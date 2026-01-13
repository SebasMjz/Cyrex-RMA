/**
 * Normaliza un número de teléfono boliviano para WhatsApp
 * WhatsApp requiere formato: código de país + número sin símbolos
 * Ejemplo: 59177947379
 */
export function normalizePhoneForWhatsApp(phone: string): string {
  // Remover todos los caracteres no numéricos
  let cleanNumber = phone.replace(/[^0-9]/g, '');
  
  // Si el número comienza con 591, está correcto
  if (cleanNumber.startsWith('591')) {
    return cleanNumber;
  }
  
  // Si comienza con 0, removerlo (números locales bolivianos a veces empiezan con 0)
  if (cleanNumber.startsWith('0')) {
    cleanNumber = cleanNumber.substring(1);
  }
  
  // Si tiene 8 dígitos (número local boliviano), agregar código de país
  if (cleanNumber.length === 8) {
    return '591' + cleanNumber;
  }
  
  // Si tiene 11 dígitos y no empieza con 591, asumimos que falta el código de país
  if (cleanNumber.length < 11) {
    return '591' + cleanNumber;
  }
  
  // Retornar el número limpio
  return cleanNumber;
}

/**
 * Valida que un número de teléfono boliviano sea válido
 */
export function validateBolivianPhone(phone: string): boolean {
  const cleanNumber = phone.replace(/[^0-9]/g, '');
  
  // Número boliviano con código de país: 591 + 8 dígitos = 11 dígitos
  if (cleanNumber.startsWith('591') && cleanNumber.length === 11) {
    return true;
  }
  
  // Número local boliviano: 8 dígitos
  if (cleanNumber.length === 8) {
    return true;
  }
  
  return false;
}
