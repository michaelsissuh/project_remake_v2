import dns from "dns";

const { resolveMx, resolve4, resolve6 } = dns.promises;

export const isEmailFormatValid = (email) => {
  // More comprehensive email regex that follows RFC 5322 basic format
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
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
