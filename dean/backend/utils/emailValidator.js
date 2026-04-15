import dns from "dns";

const { resolveMx, resolve4, resolve6 } = dns.promises;

export const isEmailFormatValid = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateEmailDomain = async (email) => {
  const domain = email.split("@")[1];
  if (!domain) return false;

  try {
    const mxRecords = await resolveMx(domain);
    if (Array.isArray(mxRecords) && mxRecords.length > 0) return true;
  } catch (err) {
    // ignore and try next fallback
  }

  try {
    const aRecords = await resolve4(domain);
    if (Array.isArray(aRecords) && aRecords.length > 0) return true;
  } catch (err) {
    // ignore and try next fallback
  }

  try {
    const aaaaRecords = await resolve6(domain);
    if (Array.isArray(aaaaRecords) && aaaaRecords.length > 0) return true;
  } catch (err) {
    return false;
  }

  return false;
};
