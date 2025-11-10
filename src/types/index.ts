export type RunRow = {
  date: string;
  person: string;
  miles: number;
};

export type ParsedResult = {
  rows: RunRow[];
  errors: string[];
};
