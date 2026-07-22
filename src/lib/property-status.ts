export const OWNER_INTENT_LABEL: Record<string, string> = {
  Unknown: "Unknown",
  Not_Selling: "Not Selling",
  Open_To_Talk: "Open to Talk",
  Actively_Selling: "Actively Selling",
};

export const OWNER_INTENT_CLASS: Record<string, string> = {
  Unknown: "border-gray-200 bg-gray-100 text-gray-500",
  Not_Selling: "border-red-200 bg-red-100 text-red-700",
  Open_To_Talk: "border-yellow-200 bg-yellow-100 text-yellow-700",
  Actively_Selling: "border-green-200 bg-green-100 text-green-700",
};

export const STATUS_LABEL: Record<string, string> = {
  MLS_Leads: "MLS Leads",
  Deal_Sourcing: "Deal Sourcing",
  Active_Leads: "Active Leads",
  Underwriting: "Underwriting",
  Offering: "Offering",
  Under_Contract: "Under Contract",
  Tracking: "Tracking",
  Archived: "Archived",
};

export const STATUS_CLASS: Record<string, string> = {
  MLS_Leads: "border-gray-200 bg-gray-100 text-gray-500",
  Deal_Sourcing: "border-blue-200 bg-blue-100 text-blue-700",
  Active_Leads: "border-green-200 bg-green-100 text-green-700",
  Underwriting: "border-yellow-200 bg-yellow-100 text-yellow-700",
  Offering: "border-orange-200 bg-orange-100 text-orange-700",
  Under_Contract: "border-red-200 bg-red-100 text-red-700",
  Tracking: "border-purple-200 bg-purple-100 text-purple-700",
  Archived: "border-gray-400 bg-gray-300 text-gray-600",
};
