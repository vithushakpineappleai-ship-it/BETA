const DEV_API_ORIGIN_FALLBACK = "https://paiwebsitedev.pineappleai.cloud";

export const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || DEV_API_ORIGIN_FALLBACK;
export const API_BASE_URL = process.env.REACT_APP_API_URL || `${API_ORIGIN}/api`;
