import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { projectService, taskService } from '../api/services';

interface Task {
    id: number;
    title: string;
    description: string;
    status: string;
    priority: string;
    assignedUserName?: string;
    dueDate?: string;
}

interface ProjectMember {
    userId: number;
    username: string;
    role: string;
}

interface Project {
    id: number;
    name: string;
    description: string;
    ownerName: string;
    members: ProjectMember[];
}

const ProjectDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [project, setProject] = useState<Project | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [taskSearchQuery, setTaskSearchQuery] = useState('');

    // Filter tasks based on search query
    const filteredTasks = tasks.filter(t =>
        t.title.toLowerCase().includes(taskSearchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(taskSearchQuery.toLowerCase())
    );

    // Member Modal
    const [showMemberModal, setShowMemberModal] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteError, setInviteError] = useState('');

    // New Task Form
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [priority, setPriority] = useState('Medium');
    const [dueDate, setDueDate] = useState('');

    const projectId = Number(id);

    const handleDeleteProject = async () => {
        try {
            await projectService.delete(projectId);
            navigate('/');
        } catch (error) {
            console.error('Failed to delete project', error);
        }
    };

    useEffect(() => {
        loadData();
    }, [projectId]);

    const loadData = async () => {
        if (!projectId) return;
        try {
            const p = await projectService.getById(projectId);
            setProject(p);
            const t = await taskService.getByProject(projectId);
            setTasks(t);
        } catch (error) {
            console.error('Failed to load project data', error);
        }
    };

    const handleInviteMember = async (e: React.FormEvent) => {
        e.preventDefault();
        setInviteError('');
        try {
            await projectService.addMember(projectId, inviteEmail);
            setInviteEmail('');
            setShowMemberModal(false);
            loadData();
        } catch (error: any) {
            const errorMessage = typeof error.response?.data === 'string'
                ? error.response.data
                : error.response?.data?.title || 'Failed to add member';
            setInviteError(errorMessage);
        }
    };

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await taskService.create({
                projectId,
                title,
                description: desc,
                priority,
                dueDate: dueDate ? new Date(dueDate) : null
            });
            setShowTaskModal(false);
            setTitle('');
            setDesc('');
            setDueDate('');
            loadData();
        } catch (error) {
            console.error('Failed to create task', error);
        }
    };

    const handleDragStart = (e: React.DragEvent, taskId: number) => {
        e.dataTransfer.setData('taskId', taskId.toString());
        e.currentTarget.classList.add('opacity-50');
    };

    const handleDragEnd = (e: React.DragEvent) => {
        e.currentTarget.classList.remove('opacity-50');
    };

    const handleDrop = async (e: React.DragEvent, targetStatus: string) => {
        const taskId = Number(e.dataTransfer.getData('taskId'));
        if (!taskId) return;

        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        // One-way workflow: Todo → InProgress → Done
        const statusOrder: Record<string, number> = { 'Todo': 0, 'InProgress': 1, 'Done': 2 };
        const currentOrder = statusOrder[task.status] ?? 0;
        const targetOrder = statusOrder[targetStatus] ?? 0;

        // Only allow moving forward (or staying in place)
        if (targetOrder < currentOrder) {
            console.log('Cannot move task backwards');
            return;
        }

        // Same status, do nothing
        if (task.status === targetStatus) return;

        // Optimistic update
        const updatedTasks = tasks.map(t => t.id === taskId ? { ...t, status: targetStatus } : t);
        setTasks(updatedTasks);

        try {
            await taskService.updateStatus(taskId, targetStatus);
        } catch (error) {
            console.error('Failed to update status', error);
            loadData(); // Revert on error
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const StatusColumn = ({ status, label, color }: { status: string, label: string, color: string }) => {
        const columnTasks = filteredTasks.filter(t => t.status === status);

        return (
            <div
                className="flex-1 bg-slate-100/50 rounded-xl p-4 flex flex-col h-full border border-slate-200"
                onDrop={(e) => handleDrop(e, status)}
                onDragOver={handleDragOver}
            >
                <div className={`flex justify-between items-center mb-4 pb-3 border-b border-slate-200 ${color}`}>
                    <h3 className="font-bold text-slate-700">{label}</h3>
                    <span className="bg-white px-2.5 py-0.5 rounded-full text-xs font-bold shadow-sm">{columnTasks.length}</span>
                </div>
                <div className="space-y-3 flex-1 overflow-y-auto min-h-[500px]">
                    {columnTasks.map(task => (
                        <div
                            key={task.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, task.id)}
                            onDragEnd={handleDragEnd}
                            className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 cursor-move hover:shadow-md hover:border-blue-300 transition-all group"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-semibold text-slate-800 leading-tight">{task.title}</h4>
                                <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${task.priority === 'High' ? 'bg-red-100 text-red-600' :
                                    task.priority === 'Medium' ? 'bg-amber-100 text-amber-600' :
                                        'bg-emerald-100 text-emerald-600'
                                    }`}>
                                    {task.priority}
                                </span>
                            </div>
                            <p className="text-sm text-slate-500 mb-3 line-clamp-2">{task.description}</p>
                            <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white flex items-center justify-center text-xs font-bold">
                                        {(task.assignedUserName || '?')[0].toUpperCase()}
                                    </div>
                                    <span className="text-xs text-slate-400 font-medium truncate max-w-[80px]">{task.assignedUserName || 'Unassigned'}</span>
                                </div>
                                {task.dueDate && (
                                    <div className="text-xs text-slate-400 flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        {new Date(task.dueDate).toLocaleDateString()}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {columnTasks.length === 0 && (
                        <div className="h-24 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center text-slate-400 text-sm italic">
                            No tasks here
                        </div>
                    )}
                </div>
            </div>
        );
    };

    if (!project) return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    );

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <header className="border-b border-slate-200 bg-white px-8 py-5 flex justify-between items-center sticky top-0 z-10 shadow-sm">
                <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-1">
                        <Link to="/" className="hover:text-blue-600 transition flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                            Dashboard
                        </Link>
                        <span className="text-slate-300">/</span>
                        <span className="text-slate-900">{project.name}</span>
                    </div>
                    <div className="flex items-end gap-4">
                        <h1 className="text-2xl font-bold text-slate-900 leading-none">{project.name}</h1>
                        <div className="flex items-center -space-x-2">
                            {project.members && project.members.map(member => (
                                <div key={member.userId} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600" title={`${member.username} (${member.role})`}>
                                    {member.username[0].toUpperCase()}
                                </div>
                            ))}
                            <button
                                onClick={() => setShowMemberModal(true)}
                                className="w-8 h-8 rounded-full border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400 hover:text-blue-600 hover:border-blue-400 transition"
                                title="Invite Member"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                            </button>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative w-48 sm:w-64">
                        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                        <input
                            type="text"
                            placeholder="Tìm kiếm task..."
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition text-sm"
                            value={taskSearchQuery}
                            onChange={(e) => setTaskSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowDeleteModal(true)}
                        className="text-slate-400 hover:text-red-500 p-2.5 rounded-lg hover:bg-red-50 transition"
                        title="Delete Project"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                    <button
                        onClick={() => setShowTaskModal(true)}
                        className="bg-blue-600 text-white px-5 py-2.5 rounded-lg shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition font-medium flex items-center gap-2"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        Add Task
                    </button>
                </div>
            </header>

            <div className="flex-1 overflow-x-auto p-8 bg-slate-50">
                <div className="flex gap-8 h-full min-w-[1000px] max-w-7xl mx-auto">
                    <StatusColumn status="Todo" label="To Do" color="text-slate-600" />
                    <StatusColumn status="InProgress" label="In Progress" color="text-blue-600" />
                    <StatusColumn status="Done" label="Completed" color="text-emerald-600" />
                </div>
            </div>

            {/* Create Task Modal */}
            {showTaskModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-slate-900">New Task</h2>
                            <button onClick={() => setShowTaskModal(false)} className="text-slate-400 hover:text-slate-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Title</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                                <textarea
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition resize-none"
                                    rows={3}
                                    value={desc}
                                    onChange={(e) => setDesc(e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Priority</label>
                                    <select
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition"
                                        value={priority}
                                        onChange={(e) => setPriority(e.target.value)}
                                    >
                                        <option value="Low">Low</option>
                                        <option value="Medium">Medium</option>
                                        <option value="High">High</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Due Date</label>
                                    <input
                                        type="date"
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowTaskModal(false)}
                                    className="px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-600/20"
                                >
                                    Create Task
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Invite Member Modal */}
            {showMemberModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-slate-900">Invite Member</h2>
                            <button onClick={() => setShowMemberModal(false)} className="text-slate-400 hover:text-slate-600">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        {inviteError && <div className="text-red-500 text-sm mb-4">{inviteError}</div>}
                        <form onSubmit={handleInviteMember}>
                            <div className="mb-6">
                                <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                                <input
                                    type="email"
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="friend@example.com"
                                    value={inviteEmail}
                                    onChange={(e) => setInviteEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-blue-600 text-white font-bold py-2.5 rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-600/20"
                            >
                                Send Invite
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </div>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900 text-center mb-2">Delete Project?</h2>
                        <p className="text-slate-500 text-center mb-6">This action cannot be undone. All tasks and data will be permanently deleted.</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteModal(false)}
                                className="flex-1 px-5 py-2.5 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition border border-slate-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDeleteProject}
                                className="flex-1 px-5 py-2.5 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition shadow-lg shadow-red-600/20"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDetails;
