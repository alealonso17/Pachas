export type Expense = { name: string; paidBy: string; date: string | Date; total: number };
export type Settlement = { from: string; to: string; amount: number; date: string | Date };

// Quién le tiene que pagar a quién para quedar en paz. Todo en céntimos.
// Se usa en la pantalla (DataViaje) y en el servidor (para saber si el viaje ya está saldado).
export function settleUp(people: string[], expenses: Expense[], settlements: Settlement[] = []) {
    const total = expenses.reduce((sum, e) => sum + e.total, 0);
    const share = people.length > 0 ? total / people.length : 0;

    // positivo: le deben dinero · negativo: debe dinero
    const balances = people.map((name) => {
        const paid = expenses.filter((e) => e.paidBy === name).reduce((sum, e) => sum + e.total, 0);
        const sent = settlements.filter((s) => s.from === name).reduce((sum, s) => sum + s.amount, 0);
        const received = settlements.filter((s) => s.to === name).reduce((sum, s) => sum + s.amount, 0);
        return { name, amount: Math.round(paid - share + sent - received) };
    });

    const debtors = balances.filter((b) => b.amount < 0).map((b) => ({ ...b, amount: -b.amount }));
    const creditors = balances.filter((b) => b.amount > 0);
    const transfers: { from: string; to: string; amount: number }[] = [];

    // el que más debe le paga al que más tiene que recibir, hasta cuadrar
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
        const amount = Math.min(debtors[i].amount, creditors[j].amount);
        // los céntimos sueltos que salen al dividir no cuentan como deuda
        if (amount >= people.length) transfers.push({ from: debtors[i].name, to: creditors[j].name, amount });
        debtors[i].amount -= amount;
        creditors[j].amount -= amount;
        if (debtors[i].amount === 0) i++;
        if (creditors[j].amount === 0) j++;
    }

    return { total, share, transfers };
}
