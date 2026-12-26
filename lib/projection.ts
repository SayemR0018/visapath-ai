export const PRICE = {
  bangladesh: { price: 600, cost: 150 },
  global: { price: 2400, cost: 480 },
  enterprise: { price: 18000, cost: 3600 },
};

export const YEARS = [
  { year: 1, bangladesh: 100, global: 0, enterprise: 0 },
  { year: 2, bangladesh: 500, global: 500, enterprise: 20 },
  { year: 3, bangladesh: 1000, global: 4000, enterprise: 250 },
  { year: 4, bangladesh: 1500, global: 11000, enterprise: 1000 },
  { year: 5, bangladesh: 2000, global: 22000, enterprise: 2600 },
];

export function yearRevenue(row: (typeof YEARS)[number]): number {
  return (
    row.bangladesh * PRICE.bangladesh.price +
    row.global * PRICE.global.price +
    row.enterprise * PRICE.enterprise.price
  );
}

export function yearCost(row: (typeof YEARS)[number]): number {
  return (
    row.bangladesh * PRICE.bangladesh.cost +
    row.global * PRICE.global.cost +
    row.enterprise * PRICE.enterprise.cost
  );
}

export function projectionTable() {
  return YEARS.map((row) => {
    const revenue = yearRevenue(row);
    const cost = yearCost(row);
    const profit = revenue - cost;
    return {
      ...row,
      revenue,
      cost,
      profit,
      margin: revenue === 0 ? 0 : profit / revenue,
    };
  });
}
