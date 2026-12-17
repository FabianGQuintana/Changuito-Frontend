import { Suspense } from "react";
import type { Metadata } from "next";
import { deleteProductAction } from "../actions";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ProductFormDialog } from "@/components/admin/forms";
import { Pagination } from "@/components/admin/Pagination";
import { SectionSkeleton } from "@/components/admin/Skeletons";
import { Toolbar } from "@/components/admin/Toolbar";
import { cellClass, DataTable, EmptyRows, Panel, rowClass } from "@/components/admin/ui";
import { ADMIN_PAGE_SIZE, readListParams, type RawSearchParams } from "@/lib/admin";
import { getAdminProductsPage, requireAdmin } from "@/lib/admin.server";

export const metadata: Metadata = { title: "Productos · Panel admin · Changuito" };

export default function AdminProductsPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<SectionSkeleton title="Gestión de productos" />}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}

async function Products({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  await requireAdmin();
  const params = readListParams(await searchParams);
  const data = await getAdminProductsPage({ ...params, categoryId: params.f, size: ADMIN_PAGE_SIZE });
  const categories = [...data.categories].sort((a, b) => a.name.localeCompare(b.name, "es"));

  return (
    <>
      <AdminHeader title="Gestión de productos" action={<ProductFormDialog categories={categories} />} />
      <Panel>
        <Toolbar
          placeholder="Buscar producto o marca…"
          filterLabel="Categoría"
          filters={categories.map((c) => ({ value: c.id, label: c.name }))}
        />
        <DataTable
          caption="Productos del catálogo"
          heads={[{ label: "Producto", sort: "producto" }, { label: "Marca", sort: "marca" }, { label: "Categoría", sort: "categoria" }, { label: "Unidad", sort: "unidad" }, "Precios", "Acciones"]}
          empty={data.items.length === 0 ? <EmptyRows /> : undefined}
        >
          {data.items.map((p) => (
            <tr key={p.id} className={rowClass}>
              <th scope="row" className={`${cellClass} font-semibold`}>{p.name}</th>
              <td className={cellClass}>{p.brand}</td>
              <td className={cellClass}>{p.categoryName}</td>
              <td className={`${cellClass} text-meta text-tinta-suave`}>{p.unitOfMeasurement}</td>
              <td className={`${cellClass} text-meta text-tinta-suave`}>
                {p.retailsCount === null ? "—" : `${p.retailsCount} ${p.retailsCount === 1 ? "comercio" : "comercios"}`}
              </td>
              <td className={cellClass}>
                <div className="flex flex-wrap gap-1.5">
                  <ProductFormDialog product={p} categories={categories} />
                  <ConfirmButton
                    title="¿Eliminar este producto?"
                    description={`«${p.name}» deja de verse en la app. Es un borrado lógico: no se pierde el historial de precios.`}
                    action={deleteProductAction.bind(null, p.id)}
                  />
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
        <Pagination page={data.page} totalPages={data.totalPages} total={data.total} basePath="/admin/productos" params={params} />
      </Panel>
    </>
  );
}
