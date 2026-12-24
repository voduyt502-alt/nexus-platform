import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Bot, CalendarDays,
  Check, CheckCheck, ChevronDown, CircleHelp, Command, FileText,
  FolderKanban, Gauge, LayoutDashboard, MoreHorizontal, Plus, Search,
  Send, Settings2, Sparkles, Target, Workflow, X, Zap
} from 'lucide-react'

type Task = {
  id: number
  title: string
  project: string
  priority: 'High' | 'Medium' | 'Low'
  status: 'In progress' | 'To do' | 'Done'
  due: string
}

const initialTasks: Task[] = [
  { id: 1, title: 'Map out the product experience', project: 'NEXUS Platform', priority: 'High', status: 'In progress', due: 'Today' },
  { id: 2, title: 'Build the authentication flow', project: 'Core development', priority: 'High', status: 'To do', due: 'Tomorrow' },
  { id: 3, title: 'Review database structure', project: 'Core development', priority: 'Medium', status: 'In progress', due: 'Dec 27' },
  { id: 4, title: 'Prepare first product update', project: 'NEXUS Platform', priority: 'Low', status: 'Done', due: 'Dec 22' },
]

const navItems = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My projects', icon: FolderKanban },
  { label: 'AI assistant', icon: Bot },
  { label: 'Automations', icon: Workflow },
  { label: 'Analytics', icon: Activity },
  { label: 'Documents', icon: FileText },
]

function App() {
  const [activeNav, setActiveNav] = useState('Overview')
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('nexus-tasks')
      return saved ? JSON.parse(saved) as Task[] : initialTasks
    } catch {
      return initialTasks
    }
  })
  const [apiStatus, setApiStatus] = useState<'connecting' | 'online' | 'offline'>('connecting')
  const [filter, setFilter] = useState('All tasks')
  const [query, setQuery] = useState('')
  const [showComposer, setShowComposer] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newProject, setNewProject] = useState('NEXUS Platform')
  const [newPriority, setNewPriority] = useState<Task['priority']>('Medium')
  const [assistantText, setAssistantText] = useState('')
  const [showAssistant, setShowAssistant] = useState(false)

  const persistLocal = (next: Task[]) => {
    setTasks(next)
    localStorage.setItem('nexus-tasks', JSON.stringify(next))
  }

  useEffect(() => {
    let active = true
    fetch('/api/tasks')
      .then(response => {
        if (!response.ok) throw new Error('API request failed')
        return response.json()
      })
      .then(result => {
        if (!active) return
        const serverTasks = result.data as Task[]
        setTasks(serverTasks)
        localStorage.setItem('nexus-tasks', JSON.stringify(serverTasks))
        setApiStatus('online')
      })
      .catch(() => {
        if (active) setApiStatus('offline')
      })
    return () => { active = false }
  }, [])

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === 'All tasks' || task.status === filter
    const matchesQuery = (task.title + task.project).toLowerCase().includes(query.toLowerCase())
    return matchesFilter && matchesQuery
  }), [tasks, filter, query])

  const completed = tasks.filter(task => task.status === 'Done').length
  const completion = tasks.length ? Math.round(completed / tasks.length * 100) : 0

  const addTask = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!newTitle.trim()) return
    const draft = { title: newTitle.trim(), project: newProject, priority: newPriority, status: 'To do' as const, due: 'No date' }
    if (apiStatus === 'online') {
      try {
        const response = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(draft) })
        if (!response.ok) throw new Error('Create failed')
        const result = await response.json()
        persistLocal([result.data as Task, ...tasks])
      } catch {
        setApiStatus('offline')
        persistLocal([{ id: Date.now(), ...draft }, ...tasks])
      }
    } else {
      persistLocal([{ id: Date.now(), ...draft }, ...tasks])
    }
    setNewTitle('')
    setShowComposer(false)
  }

  const cycleStatus = async (task: Task) => {
    const nextStatus: Task['status'] = task.status === 'To do' ? 'In progress' : task.status === 'In progress' ? 'Done' : 'To do'
    if (apiStatus === 'online') {
      try {
        const response = await fetch('/api/tasks/' + task.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: nextStatus }) })
        if (!response.ok) throw new Error('Update failed')
        const result = await response.json()
        persistLocal(tasks.map(item => item.id === task.id ? result.data as Task : item))
        return
      } catch {
        setApiStatus('offline')
      }
    }
    persistLocal(tasks.map(item => item.id === task.id ? { ...item, status: nextStatus } : item))
  }

  const removeTask = async (id: number) => {
    if (apiStatus === 'online') {
      try {
        const response = await fetch('/api/tasks/' + id, { method: 'DELETE' })
        if (!response.ok) throw new Error('Delete failed')
      } catch {
        setApiStatus('offline')
      }
    }
    persistLocal(tasks.filter(task => task.id !== id))
  }

  const todayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const pageTitle = activeNav === 'Overview' ? `${greeting}, Louis` : activeNav
  const pageSubtitle = activeNav === 'Overview'
    ? "Here's what's happening across your workspace today."
    : `Your ${activeNav.toLowerCase()} workspace is ready to explore.`

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark"><Command size={19} /></div><span>NEXUS</span><span className="brand-version">BETA</span></div>
        <div className="workspace-switch"><div className="workspace-avatar">L</div><div className="workspace-copy"><strong>Louis workspace</strong><span>Personal plan</span></div><ChevronDown size={15} /></div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="main-nav">
          {navItems.map(item => {
            const Icon = item.icon
            return <button key={item.label} className={`nav-item ${activeNav === item.label ? 'active' : ''}`} onClick={() => setActiveNav(item.label)}><Icon size={18} /><span>{item.label}</span>{item.label === 'AI assistant' && <span className="nav-new">NEW</span>}</button>
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={17} /></div><strong>Make space for big ideas.</strong><p>Your workspace, connected in one place.</p><button onClick={() => setActiveNav('My projects')}>Explore workspace <ArrowUpRight size={14} /></button></div>
          <button className="nav-item"><Settings2 size={18} /><span>Settings</span></button>
          <button className="nav-item"><CircleHelp size={18} /><span>Help center</span></button>
          <div className="profile-row"><div className="profile-avatar">LV</div><div className="profile-copy"><strong>Louis Vo</strong><span>Free workspace</span></div><MoreHorizontal size={18} /></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{activeNav}</strong></div>
          <div className="top-actions"><div className="search-box"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search anything..." /><kbd>⌘ K</kbd></div><button className="icon-button notification"><Bell size={18} /><i /></button><div className="top-avatar">LV</div></div>
        </header>

        <div className="content-wrap">
          <section className="welcome-row"><div><div className="eyebrow"><span className="live-dot" /> {todayLabel} <span className="api-status">{apiStatus === 'online' ? '· API CONNECTED' : apiStatus === 'connecting' ? '· CONNECTING…' : '· LOCAL MODE'}</span></div><h1>{pageTitle}<span className="wave">✳</span></h1><p>{pageSubtitle}</p></div><button className="primary-button" onClick={() => setShowComposer(true)}><Plus size={17} /> Create new</button></section>

          <section className="metric-grid">
            <article className="metric-card"><div className="metric-top"><span>Active projects</span><span className="metric-icon violet"><FolderKanban size={17} /></span></div><div className="metric-value">04</div><div className="metric-foot"><span className="trend positive"><ArrowUpRight size={14} /> 2 new</span><span>compared to last month</span></div><div className="sparkline purple-line"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></article>
            <article className="metric-card"><div className="metric-top"><span>Tasks completed</span><span className="metric-icon green"><CheckCheck size={17} /></span></div><div className="metric-value">{String(completed).padStart(2, '0')}<small> / {String(tasks.length).padStart(2, '0')}</small></div><div className="metric-foot"><span className="trend positive"><ArrowUpRight size={14} /> {completion}%</span><span>overall completion</span></div><div className="progress-track"><div style={{ width: `${completion}%` }} /></div></article>
            <article className="metric-card"><div className="metric-top"><span>Focus time</span><span className="metric-icon blue"><Gauge size={17} /></span></div><div className="metric-value">12.5<small> hrs</small></div><div className="metric-foot"><span className="trend positive"><ArrowUpRight size={14} /> 8.2%</span><span>this week</span></div><div className="sparkline blue-line"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div></article>
            <article className="metric-card"><div className="metric-top"><span>Productivity score</span><span className="metric-icon orange"><Target size={17} /></span></div><div className="metric-value">86<small>/100</small></div><div className="metric-foot"><span className="trend negative"><ArrowDownRight size={14} /> 2.4%</span><span>vs. last week</span></div><div className="score-track"><div /></div></article>
          </section>

          <section className="dashboard-grid">
            <article className="panel tasks-panel">
              <div className="panel-heading"><div><div className="section-kicker">YOUR WORKLOAD</div><h2>Tasks overview</h2></div><button className="subtle-button" onClick={() => setShowComposer(true)}><Plus size={15} /> Add task</button></div>
              <div className="task-toolbar"><div className="filter-tabs">{['All tasks', 'To do', 'In progress', 'Done'].map(item => <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}</button>)}</div><button className="more-button"><MoreHorizontal size={18}/></button></div>
              <div className="task-list">{visibleTasks.length ? visibleTasks.map(task => <div className="task-row" key={task.id}><button className={`task-check ${task.status === 'Done' ? 'checked' : ''}`} onClick={() => cycleStatus(task)} aria-label="Cycle task status">{task.status === 'Done' && <Check size={13}/>}</button><div className="task-info"><strong className={task.status === 'Done' ? 'task-done' : ''}>{task.title}</strong><span>{task.project}</span></div><span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span><span className="task-due">{task.due}</span><button className="delete-task" onClick={() => removeTask(task.id)} aria-label="Delete task"><X size={15}/></button></div>) : <div className="empty-state">No tasks found. Create a task to get started.</div>}</div>
              <div className="panel-footer"><span>Showing {visibleTasks.length} of {tasks.length} tasks</span><button onClick={() => { setFilter('All tasks'); setQuery('') }}>View all tasks <ArrowUpRight size={14}/></button></div>
            </article>

            <article className="panel assistant-panel">
              <div className="assistant-glow" /><div className="assistant-heading"><div className="ai-orb"><Sparkles size={19}/></div><span className="beta-pill">AI PREVIEW</span></div><div className="section-kicker">YOUR INTELLIGENCE LAYER</div><h2>Meet your AI copilot.</h2><p>Turn scattered thoughts into clear next steps. Your workspace assistant is being built right here.</p><div className="suggestion-list"><button onClick={() => setAssistantText('Help me plan my priorities for today')}> <Zap size={14}/> Plan my priorities <ArrowUpRight size={13}/></button><button onClick={() => setAssistantText('Summarize my current workload')}> <FileText size={14}/> Summarize my workload <ArrowUpRight size={13}/></button></div><form className="assistant-input" onSubmit={e => { e.preventDefault(); setShowAssistant(true) }}><input value={assistantText} onChange={e => setAssistantText(e.target.value)} placeholder="Ask anything..." /><button aria-label="Send prompt"><Send size={16}/></button></form><div className="assistant-note">Preview interface · AI model connection coming later</div></article>
          </section>

          <section className="bottom-grid">
            <article className="panel activity-panel"><div className="panel-heading"><div><div className="section-kicker">WORKSPACE PULSE</div><h2>Weekly activity</h2></div><button className="period-button">This week <ChevronDown size={14}/></button></div><div className="chart-legend"><span><i className="legend-violet"/>Completed tasks</span><span><i className="legend-muted"/>Created tasks</span></div><div className="chart"><div className="chart-y"><span>12</span><span>9</span><span>6</span><span>3</span><span>0</span></div><div className="chart-main"><div className="chart-gridlines"><i/><i/><i/><i/><i/></div><div className="bar-group">{[{d:'Mon',a:7,b:4},{d:'Tue',a:9,b:5},{d:'Wed',a:6,b:3},{d:'Thu',a:11,b:6},{d:'Fri',a:8,b:4},{d:'Sat',a:4,b:2},{d:'Sun',a:5,b:3}].map(day=><div className="bar-day" key={day.d}><div className="bars"><i style={{height:`${day.a/12*100}%`}}/><i style={{height:`${day.b/12*100}%`}}/></div><span>{day.d}</span></div>)}</div></div></div></article>
            <article className="panel focus-panel"><div className="panel-heading"><div><div className="section-kicker">STAY ON TRACK</div><h2>Focus goals</h2></div><button className="more-button"><MoreHorizontal size={18}/></button></div><div className="goal-item"><div className="goal-icon purple"><Target size={17}/></div><div className="goal-copy"><strong>Deep work sessions</strong><span>4 of 5 sessions</span><div className="goal-track"><i style={{width:'80%'}}/></div></div><b>80%</b></div><div className="goal-item"><div className="goal-icon cyan"><CalendarDays size={17}/></div><div className="goal-copy"><strong>Weekly learning</strong><span>6.5 of 8 hours</span><div className="goal-track"><i style={{width:'81%'}}/></div></div><b>81%</b></div><div className="goal-item"><div className="goal-icon amber"><CheckCheck size={17}/></div><div className="goal-copy"><strong>Task completion</strong><span>{completed} of {tasks.length} tasks</span><div className="goal-track"><i style={{width:`${completion}%`}}/></div></div><b>{completion}%</b></div></article>
          </section>
          <footer className="footer"><span>© 2026 NEXUS Workspace</span><span>Designed to connect your best work <span className="footer-star">✳</span></span><span>v0.1.0 · Early access</span></footer>
        </div>
      </main>

      {showComposer && <div className="modal-backdrop" onClick={() => setShowComposer(false)}><form className="composer-modal" onSubmit={addTask} onClick={e => e.stopPropagation()}><div className="modal-heading"><div><span className="section-kicker">WORKSPACE</span><h2>Create a task</h2></div><button type="button" className="icon-button" onClick={() => setShowComposer(false)}><X size={18}/></button></div><label>Task name<input autoFocus value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="What needs to get done?" required /></label><label>Project<select value={newProject} onChange={e => setNewProject(e.target.value)}><option>NEXUS Platform</option><option>Core development</option><option>Personal growth</option></select></label><label>Priority<select value={newPriority} onChange={e => setNewPriority(e.target.value as Task['priority'])}><option>Low</option><option>Medium</option><option>High</option></select></label><div className="modal-actions"><button type="button" className="subtle-button" onClick={() => setShowComposer(false)}>Cancel</button><button className="primary-button" type="submit"><Plus size={16}/> Create task</button></div></form></div>}
      {showAssistant && <div className="toast"><div className="toast-icon"><Bot size={17}/></div><div><strong>AI preview</strong><span>The assistant interface is ready. A real AI model will be connected in a later build.</span></div><button onClick={() => setShowAssistant(false)}><X size={15}/></button></div>}
    </div>
  )
}

export default App