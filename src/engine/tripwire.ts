export const PRACTICE_ACKNOWLEDGEMENT = "I understand this is practice only and nothing will be transmitted.";
export function canSimulateFiling(acknowledged: boolean, signerConfirmed: boolean) { return acknowledged && signerConfirmed; }
