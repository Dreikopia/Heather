import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    // Backend can spend up to 10s on the upstream weather request, so leave
    // headroom for slow providers and cold starts instead of aborting at 10s.
    timeout: 30000,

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
