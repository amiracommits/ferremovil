import type { Metadata } from "next";

import { requireAdmin } from "@/lib/auth/require-admin";
import { formatMoney } from "@/lib/format-money";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Órdenes del día",
};

type OrderRow = {
  id: string;
  created_at: string;
  receiver_name: string;
  delivery_address: string;
  payment_method: string;
  total_amount: number | string;
  status: string;
  order_items: Array<{
    id: string;
    product_id: string;
    quantity: number;
    price_at_purchase: number | string;
    products: { id: string; name: string } | null;
  }>;
};

const statusLabels: Record<string, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  delivered: "Entregada",
};

const paymentLabels: Record<string, string> = {
  cash_on_delivery: "Efectivo al recibir",
  bank_transfer: "Transferencia",
};

export default async function DailyOrdersPage() {
  await requireAdmin();
  const supabase = await createClient();

  const [
    { data: orderRows, error: ordersError },
    { data: settings, error: settingsError },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, created_at, receiver_name, delivery_address, payment_method, total_amount, status, order_items(id, product_id, quantity, price_at_purchase, products(id, name))",
      )
      .is("accounted_at", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("app_settings")
      .select("currency_symbol, decimal_separator, timezone")
      .eq("id", 1)
      .maybeSingle(),
  ]);

  if (ordersError || settingsError || !settings) {
    return (
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="rounded-lg border border-border bg-surface p-6">
          <h1 className="text-2xl font-extrabold">No pudimos cargar las órdenes</h1>
          <p className="mt-2 text-sm text-muted">
            Verifica las migraciones y vuelve a intentar.
          </p>
        </div>
      </main>
    );
  }

  const orders = (orderRows ?? []) as OrderRow[];
  const validOrders = orders.filter((order) => order.status !== "cancelled");
  const totalAmount = validOrders.reduce(
    (total, order) => total + Number(order.total_amount),
    0,
  );
  const totalUnits = validOrders.reduce(
    (total, order) =>
      total + order.order_items.reduce((itemTotal, item) => itemTotal + item.quantity, 0),
    0,
  );

  const productTotals = new Map<
    string,
    { id: string; name: string; quantity: number; amount: number }
  >();

  validOrders.forEach((order) => {
    order.order_items.forEach((item) => {
      const current = productTotals.get(item.product_id) ?? {
        id: item.product_id,
        name: item.products?.name ?? "Producto no disponible",
        quantity: 0,
        amount: 0,
      };

      current.quantity += item.quantity;
      current.amount += item.quantity * Number(item.price_at_purchase);
      productTotals.set(item.product_id, current);
    });
  });

  const topProducts = [...productTotals.values()]
    .sort((first, second) => second.quantity - first.quantity)
    .slice(0, 5);

  const dateFormatter = new Intl.DateTimeFormat("es-HN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: settings.timezone,
  });

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted">
          Operación actual
        </p>
        <h1 className="mt-2 text-3xl font-extrabold">Órdenes del día</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Órdenes pendientes de contabilizar. Permanecerán aquí hasta ser trasladadas al
          histórico.
        </p>
      </div>

      <section aria-label="Resumen de órdenes" className="mt-7 grid gap-4 sm:grid-cols-3">
        <article className="rounded-lg border border-border bg-surface p-5">
          <p className="text-sm font-semibold text-muted">Cantidad de órdenes</p>
          <p className="mt-3 text-3xl font-black text-title">{orders.length}</p>
        </article>
        <article className="rounded-lg border border-border bg-surface p-5">
          <p className="text-sm font-semibold text-muted">Total acumulado</p>
          <p className="mt-3 text-3xl font-black text-title">
            {formatMoney(totalAmount, settings.currency_symbol, settings.decimal_separator)}
          </p>
        </article>
        <article className="rounded-lg border border-border bg-surface p-5">
          <p className="text-sm font-semibold text-muted">Unidades solicitadas</p>
          <p className="mt-3 text-3xl font-black text-title">{totalUnits}</p>
        </article>
      </section>

      <section className="mt-6 rounded-lg border border-border bg-surface p-5" aria-labelledby="top-products-title">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
            Rendimiento
          </p>
          <h2 id="top-products-title" className="mt-2 text-2xl font-extrabold">
            Productos más vendidos
          </h2>
        </div>

        {topProducts.length === 0 ? (
          <p className="mt-5 text-sm text-muted">Aún no hay productos vendidos.</p>
        ) : (
          <ol className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-5">
            {topProducts.map((product, index) => (
              <li key={product.id} className="rounded-md bg-background p-4">
                <span className="text-xs font-black text-title">#{index + 1}</span>
                <p className="mt-2 line-clamp-2 text-sm font-bold text-foreground">
                  {product.name}
                </p>
                <p className="mt-3 text-2xl font-black text-title">{product.quantity}</p>
                <p className="text-xs text-muted">unidades</p>
                <p className="mt-2 text-xs font-semibold text-foreground">
                  {formatMoney(
                    product.amount,
                    settings.currency_symbol,
                    settings.decimal_separator,
                  )}
                </p>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="mt-6" aria-labelledby="orders-list-title">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">
              Detalle operativo
            </p>
            <h2 id="orders-list-title" className="mt-2 text-2xl font-extrabold">
              Órdenes generadas
            </h2>
          </div>
          <span className="text-sm font-semibold text-muted">{orders.length} registros</span>
        </div>

        {orders.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-border bg-surface p-8 text-center">
            <h3 className="text-lg font-bold">No hay órdenes por contabilizar</h3>
            <p className="mt-2 text-sm text-muted">
              Las nuevas compras aparecerán aquí después de completar el checkout.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4">
            {orders.map((order) => (
              <article key={order.id} className="rounded-lg border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-title">
                        Orden #{order.id.slice(0, 8).toUpperCase()}
                      </h3>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-bold ${
                          order.status === "cancelled"
                            ? "bg-warning text-on-warning"
                            : "bg-field text-on-field"
                        }`}
                      >
                        {statusLabels[order.status] ?? order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {dateFormatter.format(new Date(order.created_at))}
                    </p>
                    <p className="mt-3 text-sm font-bold text-foreground">
                      {order.receiver_name}
                    </p>
                    <p className="mt-1 max-w-2xl text-sm leading-6 text-muted">
                      {order.delivery_address}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-2xl font-black text-title">
                      {formatMoney(
                        Number(order.total_amount),
                        settings.currency_symbol,
                        settings.decimal_separator,
                      )}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {paymentLabels[order.payment_method] ?? order.payment_method}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-border pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted">
                    Productos
                  </p>
                  <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                    {order.order_items.map((item) => (
                      <li key={item.id} className="flex justify-between gap-4 text-sm">
                        <span className="text-foreground">
                          {item.quantity} × {item.products?.name ?? "Producto no disponible"}
                        </span>
                        <span className="shrink-0 font-semibold text-muted">
                          {formatMoney(
                            item.quantity * Number(item.price_at_purchase),
                            settings.currency_symbol,
                            settings.decimal_separator,
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
