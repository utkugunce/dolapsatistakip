"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ShoppingBag, PlusCircle, Settings } from "lucide-react";
import clsx from "clsx";

export default function Navbar() {
    const pathname = usePathname();

    const navItems = [
        { name: "Dashboard", href: "/", icon: LayoutDashboard },
        { name: "Envanter", href: "/products", icon: ShoppingBag },
        { name: "Ürün Ekle", href: "/products/add", icon: PlusCircle },
        // { name: "Ayarlar", href: "/settings", icon: Settings },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 md:relative md:border-t-0 md:bg-gray-900 md:w-64 md:h-screen md:flex-col md:border-r">
            <div className="flex flex-row items-center justify-between h-16 px-4 md:flex-col md:h-full md:justify-start md:px-4 md:py-8">
                <div className="hidden md:flex items-center gap-2 mb-8 px-2">
                    <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                        <ShoppingBag className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xl font-bold text-white">StokTakip</span>
                </div>

                <div className="flex flex-row md:flex-col w-full justify-around md:justify-start gap-1 md:gap-2">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={clsx(
                                    "flex flex-col md:flex-row items-center md:gap-3 p-2 md:px-4 md:py-3 rounded-lg transition-colors",
                                    isActive
                                        ? "text-indigo-600 md:bg-indigo-600 md:text-white"
                                        : "text-gray-500 hover:text-gray-900 md:text-gray-400 md:hover:text-white md:hover:bg-gray-800"
                                )}
                            >
                                <Icon className="w-6 h-6 md:w-5 md:h-5" />
                                <span className="text-xs md:text-sm font-medium mt-1 md:mt-0">{item.name}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
}
