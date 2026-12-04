import Container from "@/components/container";
import AdminSection from "@/components/admin/admin-section";
import AdminShell from "@/components/admin/admin-shell";

export const metadata = {
  title: 'Админ-панель | VAGCLUB21',
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <AdminSection className="page ppt ppb">
      <Container>
        <AdminShell>{children}</AdminShell>
      </Container>
    </AdminSection>
  );
}
