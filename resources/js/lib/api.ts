import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 10000,

    headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
    },
});

api.interceptors.response.use(
    (response) => response,

    (error) => {
        if (axios.isAxiosError(error)) {
            console.error(
                'API Error:',
                error.response?.data?.message ?? error.message,
            );
        }

        return Promise.reject(error);
    },
);

export default api;
