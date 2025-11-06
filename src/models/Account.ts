export interface Account {
  id: number;
  name: string;
  type: 'Asset'|'Liability'|'Equity'|'Income'|'Expense';
}
