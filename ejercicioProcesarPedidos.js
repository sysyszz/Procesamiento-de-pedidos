const pedidos = [
  { id: 1, cliente: "Ana",  items: [{ sku: "A1", precio: 12000, cantidad: 2 }, { sku: "B1", precio: 8000, cantidad: 1 }], cupon: "DESC10" },
  { id: 2, cliente: "Luis", items: [{ sku: "A1", precio: 12000, cantidad: 1 }, { sku: "C1", precio: 20000, cantidad: 3 }], cupon: null },
  { id: 3, cliente: "Sofi", items: [{ sku: "D1", precio: 5000,  cantidad: 0 }], cupon: "DESC20" },
  { id: 4, cliente: "Juan", items: [],                                           cupon: "DESC10" },
];

const cupones = {
  DESC10: 0.10,
  DESC20: 0.20,
};

function validarPedido(pedido) {
  return new Promise((resolve, reject) => {
    if (pedido.items.length === 0) {
      return reject({ id: pedido.id, cliente: pedido.cliente, error: "El pedido no tiene items" });
    }
    for (const item of pedido.items) {
      if (item.cantidad <= 0) {
        return reject({ id: pedido.id, cliente: pedido.cliente, error: `Item ${item.sku}: cantidad inválida (${item.cantidad})` });
      }
      if (item.precio <= 0) {
        return reject({ id: pedido.id, cliente: pedido.cliente, error: `Item ${item.sku}: precio inválido (${item.precio})` });
      }
    }
    resolve(pedido);
  });
}

function calcularSubtotal(pedido) {
  return new Promise((resolve) => {
    const subtotal = pedido.items.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    resolve({ ...pedido, subtotal });
  });
}

function aplicarDescuento(pedido, cupones) {
  return new Promise((resolve) => {
    const porcentaje = pedido.cupon ? (cupones[pedido.cupon] ?? 0) : 0;
    const descuento  = pedido.subtotal * porcentaje;
    const total      = pedido.subtotal - descuento;
    resolve({ ...pedido, descuento, total });
  });
}

const pedidosOK    = [];
const pedidosError = [];

const promesas = pedidos.map((pedido) =>
  validarPedido(pedido)
    .then((p) => calcularSubtotal(p))
    .then((p) => aplicarDescuento(p, cupones))
    .then((p) => { pedidosOK.push(p); })
    .catch((err) => { pedidosError.push(err); })
);

Promise.all(promesas).then(() => {
  const resumenClientes = pedidosOK.reduce((acc, p) => {
    acc[p.cliente] = (acc[p.cliente] ?? 0) + p.total;
    return acc;
  }, {});

  const totalGeneral = pedidosOK.reduce((acc, p) => acc + p.total, 0);

  console.log("=== PEDIDOS VÁLIDOS ===");
  pedidosOK.forEach((p) =>
    console.log(`#${p.id} ${p.cliente} | subtotal: $${p.subtotal} | descuento: $${p.descuento} | total: $${p.total}`)
  );

  console.log("\n=== PEDIDOS CON ERROR ===");
  pedidosError.forEach((e) =>
    console.log(`#${e.id} ${e.cliente} → ${e.error}`)
  );

  console.log("\n=== RESUMEN POR CLIENTE ===");
  console.log(resumenClientes);

  console.log("\n=== TOTAL GENERAL ===");
  console.log(`$${totalGeneral}`);
});