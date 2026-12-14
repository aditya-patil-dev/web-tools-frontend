"use client";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "@/styles/admin.css";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();
    const { user, loading } = useAuth();
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMobileOpen(false);
    }, [children]);

    useEffect(() => {
        const allowedRoles = ["admin", "super_admin", "support"];
        if (!loading && (!user || !allowedRoles.includes(user.role))) {
            router.replace("/admin-login?error=insufficient_permissions");
        }
    }, [user, loading, router]);

    if (!user || !["admin", "super_admin", "support"].includes(user.role)) {
        return null;
    }

    return (
        <div className="adminRoot">
            <AdminSidebar
                collapsed={sidebarCollapsed}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
            />

            {mobileOpen && (
                <div className="adminOverlay" onClick={() => setMobileOpen(false)} />
            )}

            <div className={`adminMain ${sidebarCollapsed ? "collapsed" : ""}`}>
                <AdminHeader
                    collapsed={sidebarCollapsed}
                    onToggleCollapse={() => setSidebarCollapsed((s) => !s)}
                    onOpenMobile={() => setMobileOpen(true)}
                />

                <main className="adminContent">{children}</main>
            </div>
        </div>
    );
}
