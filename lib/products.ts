import { db, storage } from "./firebase";
import {
    collection,
    addDoc,
    updateDoc,
    doc,
    deleteDoc,
    getDocs,
    getDoc,
    query,
    orderBy,
    serverTimestamp
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Product } from "@/types";

const COLLECTION_NAME = "products";

export async function addProduct(product: Omit<Product, "id" | "createdAt">, imageFile?: File) {
    try {
        console.log("addProduct started", product);
        let imageUrls: string[] = [];

        // Upload image if exists
        if (imageFile) {
            console.log("Uploading image...", imageFile.name);
            const storageRef = ref(storage, `products/${Date.now()}_${imageFile.name}`);

            // Add timeout for upload
            const uploadPromise = uploadBytes(storageRef, imageFile);
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Image upload timed out. Check your internet connection or Firebase Storage rules.")), 15000)
            );

            const snapshot = await Promise.race([uploadPromise, timeoutPromise]) as any; // Type assertion as race returns unknown

            console.log("Image uploaded, getting URL...");
            const downloadURL = await getDownloadURL(snapshot.ref);
            console.log("Image URL:", downloadURL);
            imageUrls.push(downloadURL);
        }

        console.log("Adding document to Firestore...");
        const docRef = await addDoc(collection(db, COLLECTION_NAME), {
            ...product,
            images: imageUrls,
            createdAt: serverTimestamp(),
            listingDate: serverTimestamp(),
        });

        console.log("Product added with ID:", docRef.id);
        return docRef.id;
    } catch (error) {
        console.error("Error adding product: ", error);
        throw error;
    }
}

export async function getProducts() {
    const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    })) as Product[];
}

export async function getProduct(id: string) {
    const docRef = doc(db, COLLECTION_NAME, id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Product;
    } else {
        return null;
    }
}

export async function updateProduct(id: string, data: Partial<Product>, newImageFile?: File) {
    try {
        const docRef = doc(db, COLLECTION_NAME, id);
        let updateData = { ...data };

        if (newImageFile) {
            const storageRef = ref(storage, `products/${Date.now()}_${newImageFile.name}`);
            const snapshot = await uploadBytes(storageRef, newImageFile);
            const downloadURL = await getDownloadURL(snapshot.ref);

            // If replacing, we usually keep or replace. Here we replace the image list with single image for simplicity
            // or we could append. Given ProductForm logic, let's reset images to this new one.
            updateData.images = [downloadURL];
        }

        await updateDoc(docRef, updateData);
    } catch (error) {
        console.error("Error updating product:", error);
        throw error;
    }
}

export async function deleteProduct(id: string) {
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
    } catch (error) {
        console.error("Error deleting product:", error);
        throw error;
    }
}

export async function markProductAsSold(productId: string, saleData: any) {
    const productRef = doc(db, COLLECTION_NAME, productId);
    await updateDoc(productRef, {
        status: 'SOLD',
        ...saleData
    });
}

export async function getDashboardStats() {
    const products = await getProducts();

    const totalItems = products.length;
    const soldItems = products.filter(p => p.status === 'SOLD');
    const soldCount = soldItems.length;
    const forSaleCount = products.filter(p => p.status === 'FOR_SALE').length;

    const totalRevenue = soldItems.reduce((acc, curr) => acc + (curr.salePrice || 0), 0);
    const totalProfit = soldItems.reduce((acc, curr) => acc + (curr.netProfit || 0), 0);

    // Calculate total potential value (purchase price of unsold items)
    const inventoryValue = products
        .filter(p => p.status === 'FOR_SALE')
        .reduce((acc, curr) => acc + (curr.purchasePrice || 0), 0);

    return {
        totalItems,
        soldCount,
        forSaleCount,
        totalRevenue,
        totalProfit,
        inventoryValue
    };
}
