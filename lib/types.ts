export interface CalculationInputs {
  carpetArea: number;
  ratePerSqFt: number;
  gstPercent: number;
  stampDutyPercent: number;
  regCharges?: number;        // e.g. 30000
  legalCharges?: number;      // e.g. 20000
  regLegalCharges: number;    // combined 50000
  carParkingSlots: number;
  carParkingCostPerSlot: number;
  carParkingCustomAmount: number | null;
  useCustomParking: boolean;
  
  // Rules configuration
  devChargesThreshold: number; // default 700
  devChargesFlatRate: number;  // default 555000
  devChargesPsfRate: number;   // default 800

  // Brokerage configuration (Calculated strictly on AGV)
  brokeragePercent: number;    // default 3.5%
  brokerageGstPercent?: number; // default 18%

  // Current Payment configuration (% of AGV + optional ++ charges)
  currentPaymentEnabled?: boolean;
  currentPaymentPercent?: number;
  currentPaymentIncludeGst?: boolean;
  currentPaymentIncludeStampDuty?: boolean;
  currentPaymentIncludeCarParking?: boolean;
  currentPaymentIncludeRegLegal?: boolean;
  currentPaymentIncludeDevCharges?: boolean;
}

export interface CostBreakdownItem {
  id: string;
  label: string;
  subLabel?: string;
  amount: number;
  category: 'base' | 'tax' | 'statutory' | 'development' | 'amenity' | 'other';
  percentageOfTotal: number;
  isCustomizable?: boolean;
}

export interface CalculationResult {
  carpetArea: number;
  ratePerSqFt: number;
  agreementValue: number;
  gstPercent: number;
  gstAmount: number;
  stampDutyPercent: number;
  stampDutyAmount: number;
  regLegalCharges: number;
  devChargesThreshold: number;
  devChargesAmount: number;
  devChargesRuleApplied: string;
  carParkingAmount: number;
  carParkingSlots: number;
  grandTotal: number;
  items: CostBreakdownItem[];
  amountInWords: string;

  // Brokerage details & GST on Brokerage (18%)
  brokeragePercent: number;
  brokerageAmount: number;
  brokerageGstPercent: number;
  brokerageGstAmount: number;
  brokerageTotalPayout: number;
  brokerageInWords: string;
  brokerageTotalInWords: string;

  // Current Payment details (% of AGV + selected ++ values)
  currentPaymentPercent: number;
  currentPaymentAgvAmount: number;
  currentPaymentGstAmount: number;
  currentPaymentStampDutyAmount: number;
  currentPaymentTotal: number;
  currentPaymentInWords: string;
}

export interface SavedQuote {
  id: string;
  projectName?: string;
  unitNumber?: string;
  clientName?: string;
  clientPhone?: string;
  cpName?: string;
  scheme?: string;
  inputs: CalculationInputs;
  result: CalculationResult;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
