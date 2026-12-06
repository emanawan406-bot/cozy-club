export const money = (n, cur = 'PKR') => `${cur} ${Number(n || 0).toLocaleString('en-US')}`;
export const priceOf = (product, variant) => variant?.priceOverride ?? product.price;
export const date = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const dateTime = (d) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
