import axios, { AxiosError, AxiosResponse } from 'axios';


const API_BASE = 'http://localhost:8080/api';

console.log(`🌐 Configuration API Gateway: ${API_BASE}`);

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  
  withCredentials: true,
  timeout: 15000
});


api.interceptors.request.use(
  (config) => {
    
    
    if (process.env.NODE_ENV === 'development') {
      console.log('📤 Gateway Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        fullUrl: config.baseURL + (config.url || '')
      });
    }
    
    return config;
  },
  (error: any) => {
    console.error('❌ Gateway Request Error:', error);
    return Promise.reject(error);
  }
);


api.interceptors.response.use(
  (response: AxiosResponse) => {
    if (process.env.NODE_ENV === 'development') {
      console.log('📥 Gateway Response:', {
        status: response.status,
        endpoint: response.config.url,
        data: response.data
      });
    }
    return response;
  },
  (error: AxiosError) => {
    console.group('❌ Gateway Error');
    
    if (error.response) {
      console.log('HTTP Status:', error.response.status);
      console.log('Error Data:', error.response.data);
    } else if (error.request) {
      console.error('No response from Gateway');
      console.log('Check if Gateway is running on port 8080');
    } else {
      console.error('Request setup error:', error.message);
    }
    
    console.groupEnd();
    return Promise.reject(error);
  }
);



export const getCurrentUser = () => {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

export const isAuthenticated = () => !!getCurrentUser();

export const logout = () => {
  localStorage.removeItem('user');
  window.location.href = '/login';
};

export const isAdmin = () => {
  const user = getCurrentUser();
  return user?.roles?.some((role: string) => 
    role.includes('ADMIN') || role.includes('ROLE_ADMIN')
  ) || false;
};



export const loginUser = (email: string, password: string) => 
  api.post('/auth/login', { email, password });

export const registerUser = (userData: any) => 
  api.post('/auth/register', userData);

export const verifyEmail = (email: string, code: string) => 
  api.post('/auth/verify', { email, verificationCode: code });

export const getProduitsByAdmin = (adminId: string | number) =>
  api.get(`/produits/admin/${adminId}`);

export const getAllProduits = () => api.get('/produits');

export const createProduit = (produitData: any) =>
  api.post('/produits', produitData);

export const getCommandesByAdmin = (adminId: string | number) =>
  api.get(`/commandes/admin/${adminId}`);



export const testGateway = async () => {
  console.log('🧪 Testing Gateway...');
  
  try {
    // Test direct
    const response = await fetch('http://localhost:8080/api/auth/test');
    console.log(`✅ Gateway test: ${response.status}`);
    
    // Test via axios
    const axiosResponse = await api.get('/auth/test');
    console.log(`✅ Gateway route working: ${axiosResponse.data}`);
    
    return true;
  } catch (error: any) {
    console.error('❌ Gateway test failed:', error.message);
    return false;
  }
};

// ========== INIT ==========

if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  setTimeout(() => {
    console.log('⚙️ Gateway API Configured');
    
    // Optionnel: tester au démarrage
    // testGateway();
  }, 1000);
}

export default api;