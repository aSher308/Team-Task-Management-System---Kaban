import api from './axios';

export interface AuthResponse {
    id: number;
    username: string;
    email: string;
    token: string;
    role: string;
}

export const authService = {
    register: async (data: any) => {
        const response = await api.post<AuthResponse>('/auth/register', data);
        return response.data;
    },
    login: async (data: any) => {
        const response = await api.post<AuthResponse>('/auth/login', data);
        return response.data;
    }
};

export const projectService = {
    getAll: async () => {
        const response = await api.get('/projects');
        return response.data;
    },
    getById: async (id: number) => {
        const response = await api.get(`/projects/${id}`);
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/projects', data);
        return response.data;
    },
    addMember: async (projectId: number, email: string) => {
        const response = await api.post(`/projects/${projectId}/members`, { email });
        return response.data;
    },
    delete: async (projectId: number) => {
        const response = await api.delete(`/projects/${projectId}`);
        return response.data;
    }
};

export const taskService = {
    getByProject: async (projectId: number) => {
        const response = await api.get(`/tasks/project/${projectId}`);
        return response.data;
    },
    create: async (data: any) => {
        const response = await api.post('/tasks', data);
        return response.data;
    },
    updateStatus: async (taskId: number, status: string) => {
        const response = await api.patch(`/tasks/${taskId}/status`, { status });
        return response.data;
    }
};

export const dashboardService = {
    getStats: async () => {
        const response = await api.get('/dashboard/stats');
        return response.data;
    }
};

export const activityService = {
    getRecentLogs: async () => {
        const response = await api.get('/activitylogs');
        return response.data;
    }
};
