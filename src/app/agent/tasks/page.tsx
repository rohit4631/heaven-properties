'use client'

import React, { useState, useEffect } from 'react'
import { AgentLayout } from '@/components/agent/AgentLayout'
import {
  CheckSquare,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Filter,
  Calendar,
  Briefcase,
  Flag,
} from 'lucide-react'

export default function AgentTasksPage() {
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [notice, setNotice] = useState<string | null>(null)

  // Create Task Modal
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [taskType, setTaskType] = useState('Customer Follow-up')
  const [priority, setPriority] = useState('Medium')
  const [dueDate, setDueDate] = useState('')
  const [dueTime, setDueTime] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Complete Task Modal
  const [activeTask, setActiveTask] = useState<any>(null)
  const [completeModal, setCompleteModal] = useState(false)
  const [completionNotes, setCompletionNotes] = useState('')

  const loadTasks = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/agent/tasks?status=${statusFilter}&priority=${priorityFilter}`)
      if (res.ok) {
        const d = await res.json()
        setTasks(d.tasks || [])
      }
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [statusFilter, priorityFilter])

  const handleUpdateStatus = async (id: string, status: string, notes?: string) => {
    try {
      const res = await fetch('/api/agent/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status, completionNotes: notes }),
      })
      if (res.ok) {
        setNotice(`Task marked as ${status}`)
        setTimeout(() => setNotice(null), 3000)
        loadTasks()
      }
    } catch (e) {
      console.error(e)
    }
  }

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch('/api/agent/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          taskType,
          priority,
          dueDate,
          dueTime,
        }),
      })
      if (res.ok) {
        setNotice('New task created successfully!')
        setModalOpen(false)
        setTitle('')
        setDescription('')
        setDueDate('')
        setDueTime('')
        loadTasks()
        setTimeout(() => setNotice(null), 3000)
      }
    } catch (e) {
      console.error(e)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AgentLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] tracking-tight">
              Task Management & Action Items
            </h1>
            <p className="text-xs text-[#777777] mt-1">
              Admin delegations, critical follow-ups, and personal reminders.
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-4 py-2.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold uppercase rounded-full transition-colors flex items-center gap-1.5 w-fit shadow-sm"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        </div>

        {notice && (
          <div className="p-3.5 bg-[#111111] text-white text-xs font-medium rounded-xl flex items-center gap-2 shadow-sm animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-white" />
            <span>{notice}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg text-xs font-semibold text-[#111111]"
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-1.5 bg-[#F7F7F7] border border-[#EAEAEA] rounded-lg text-xs font-semibold text-[#111111]"
            >
              <option value="all">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <span className="text-xs text-[#777777]">
            Showing <strong>{tasks.length}</strong> tasks
          </span>
        </div>

        {/* Tasks List */}
        <div className="space-y-3">
          {tasks.length > 0 ? (
            tasks.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-2xl border border-[#EAEAEA] p-4 sm:p-5 shadow-sm hover:border-[#111111] transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#777777] uppercase">{task.taskCode}</span>
                    <span className="text-xs font-bold text-[#111111] truncate">{task.title}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      task.priority === 'Urgent'
                        ? 'bg-[#111111] text-white'
                        : task.priority === 'High'
                        ? 'bg-neutral-200 text-[#111111]'
                        : 'bg-[#F7F7F7] border border-[#EAEAEA] text-[#777777]'
                    }`}>
                      {task.priority}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      task.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : task.status === 'In Progress'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-[#F7F7F7] text-[#111111]'
                    }`}>
                      {task.status}
                    </span>
                  </div>

                  {task.description && (
                    <p className="text-xs text-[#777777] leading-relaxed">
                      {task.description}
                    </p>
                  )}

                  <div className="flex items-center gap-3 text-[11px] text-[#777777] flex-wrap">
                    <span>Category: <strong>{task.taskType}</strong></span>
                    <span>•</span>
                    <span>Due Date: <strong className="text-[#111111]">{task.dueDate || 'Flexible'}</strong> {task.dueTime ? `at ${task.dueTime}` : ''}</span>
                    <span>•</span>
                    <span>Delegated By: <strong>{task.assignedBy}</strong></span>
                  </div>

                  {task.completionNotes && (
                    <p className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded-xl mt-1">
                      Completion Note: {task.completionNotes}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0">
                  {task.status !== 'In Progress' && task.status !== 'Completed' && (
                    <button
                      onClick={() => handleUpdateStatus(task.id, 'In Progress')}
                      className="px-3 py-1.5 bg-[#F7F7F7] hover:bg-[#EAEAEA] border border-[#EAEAEA] text-[#111111] text-xs font-semibold rounded-full"
                    >
                      Start Task
                    </button>
                  )}

                  {task.status !== 'Completed' && (
                    <button
                      onClick={() => {
                        setActiveTask(task)
                        setCompleteModal(true)
                      }}
                      className="px-3.5 py-1.5 bg-[#111111] hover:bg-[#303030] text-white text-xs font-semibold rounded-full shadow-sm"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="py-16 text-center bg-white rounded-2xl border border-[#EAEAEA]">
              <CheckSquare className="w-10 h-10 text-[#777777] mx-auto mb-2" />
              <p className="text-sm font-bold text-[#111111]">All tasks caught up</p>
              <p className="text-xs text-[#777777] mt-1">No action items found under the selected filters.</p>
            </div>
          )}
        </div>

        {/* Modal: Complete Task with Notes */}
        {completeModal && activeTask && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#EAEAEA]">
              <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                <h3 className="text-sm font-bold text-[#111111]">Mark Task as Completed</h3>
                <button onClick={() => setCompleteModal(false)} className="p-1 hover:bg-[#F7F7F7] rounded-lg">
                  <X className="w-4 h-4 text-[#777777]" />
                </button>
              </div>

              <div className="space-y-4 pt-4 text-xs">
                <p className="text-[#111111] font-semibold">{activeTask.title}</p>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Completion Notes / Outcome</label>
                  <textarea
                    rows={3}
                    value={completionNotes}
                    onChange={(e) => setCompletionNotes(e.target.value)}
                    placeholder="e.g. Documents collected and verified, client confirmed agreement terms..."
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCompleteModal(false)}
                    className="px-4 py-2 bg-white border border-[#EAEAEA] text-[#111111] font-semibold rounded-full"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleUpdateStatus(activeTask.id, 'Completed', completionNotes)
                      setCompleteModal(false)
                      setActiveTask(null)
                      setCompletionNotes('')
                    }}
                    className="px-6 py-2 bg-[#111111] hover:bg-[#303030] text-white font-semibold rounded-full"
                  >
                    Confirm Completion
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Create Task */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#EAEAEA]">
              <div className="flex items-center justify-between pb-3 border-b border-[#EAEAEA]">
                <h3 className="text-sm font-bold text-[#111111]">Create Personal Task / Reminder</h3>
                <button onClick={() => setModalOpen(false)} className="p-1 hover:bg-[#F7F7F7] rounded-lg">
                  <X className="w-4 h-4 text-[#777777]" />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Task Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Follow up with buyer regarding bank loan sanction"
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Task Category</label>
                  <select
                    value={taskType}
                    onChange={(e) => setTaskType(e.target.value)}
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  >
                    <option value="Customer Follow-up">Customer Follow-up</option>
                    <option value="Property Inspection">Property Inspection</option>
                    <option value="Site Visit">Site Visit</option>
                    <option value="Document Collection">Document Collection</option>
                    <option value="Price Negotiation">Price Negotiation</option>
                    <option value="Client Meeting">Client Meeting</option>
                    <option value="Property Verification">Property Verification</option>
                    <option value="Deal Closure">Deal Closure</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Priority</label>
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    >
                      <option value="Urgent">Urgent</option>
                      <option value="High">High</option>
                      <option value="Medium">Medium</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold uppercase text-[#111111] mb-1">Due Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold uppercase text-[#111111] mb-1">Description / Notes</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Specific instructions or reminders..."
                    className="w-full px-3 py-2 bg-[#F7F7F7] border border-[#EAEAEA] rounded-xl font-medium"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 bg-white border border-[#EAEAEA] text-[#111111] font-semibold rounded-full"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 bg-[#111111] hover:bg-[#303030] text-white font-semibold rounded-full"
                  >
                    {submitting ? 'Creating...' : 'Save Task'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AgentLayout>
  )
}
