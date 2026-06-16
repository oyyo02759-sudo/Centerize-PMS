/**
 * Builds a PromptPay EMVCo QR payload string (the text encoded into the QR).
 * Used by the invoice modal so the rendered QR is a real, scannable PromptPay
 * code. The receiving mobile/ID here is mock — swap for the property's real
 * PromptPay target when the backend is connected.
 */

function tlv(id: string, value: string): string {
  return id + value.length.toString().padStart(2, '0') + value;
}

/** Format a Thai mobile number as the 13-char PromptPay proxy (0066 + number). */
function formatMobile(mobile: string): string {
  const digits = mobile.replace(/\D/g, '').replace(/^0/, '');
  return `0066${digits}`.padEnd(13, '0').slice(0, 13);
}

function crc16(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function buildPromptPayPayload(mobile: string, amount: number): string {
  const merchant = tlv('00', 'A000000677010111') + tlv('01', formatMobile(mobile));
  const withoutCrc =
    tlv('00', '01') +
    tlv('01', amount > 0 ? '12' : '11') +
    tlv('29', merchant) +
    tlv('53', '764') +
    (amount > 0 ? tlv('54', amount.toFixed(2)) : '') +
    tlv('58', 'TH') +
    '6304';
  return withoutCrc + crc16(withoutCrc);
}
