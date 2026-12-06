export interface DevBarcode {
  barcode: string;
  label: string;
  /** What the simulator should do with it; asserted by devBarcodes.test.ts. */
  expect: 'match' | 'no-match' | 'invalid';
}

/** Profile → Developer "simulate scan" shortcuts. All fictional (CLAUDE.md constraint 7). */
export const DEV_BARCODES: DevBarcode[] = [
  { barcode: '8901000000019', label: 'Whey Isolate Chocolate (tested)', expect: 'match' },
  { barcode: '8901000000118', label: 'Peanut Protein Bar (tested)', expect: 'match' },
  { barcode: '8901000000996', label: 'Valid EAN-13, not tested', expect: 'no-match' },
  { barcode: '012345678905', label: 'UPC-A, not tested', expect: 'no-match' },
  { barcode: '8901000000010', label: 'Invalid check digit', expect: 'invalid' },
];
