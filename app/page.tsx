'use client'

import React, { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Progress } from '@/components/ui/progress'
import {
  Menu, X, Search, Upload, FileText, Trash2, Eye, Copy, ThumbsUp,
  ThumbsDown, ChevronDown, ChevronUp, Loader2, Clock, CheckCircle,
  AlertCircle, Download, RotateCw, Plus, Calendar, Settings,
  ChevronRight, Home, BookOpen, History
} from 'lucide-react'

// Types
interface Message {
  id: string
  type: 'user' | 'assistant'
  content: string
  sources?: Source[]
  timestamp: Date
}

interface Source {
  id: string
  documentName: string
  pageNumber: number
  excerpt: string
}

interface Document {
  id: string
  name: string
  pageCount: number
  uploadDate: Date
  status: 'indexing' | 'ready' | 'failed'
  fileSize: number
}

interface HistoryItem {
  id: string
  question: string
  answer: string
  sources: Source[]
  timestamp: Date
}

interface SessionState {
  messages: Message[]
  showSources: boolean
  currentTab: 'chat' | 'documents' | 'history'
}

// Sample data
const SAMPLE_DOCUMENTS: Document[] = [
  {
    id: '1',
    name: 'Company Annual Report 2024.pdf',
    pageCount: 125,
    uploadDate: new Date('2024-01-15'),
    status: 'ready',
    fileSize: 4.2
  },
  {
    id: '2',
    name: 'Product Documentation.pdf',
    pageCount: 89,
    uploadDate: new Date('2024-01-10'),
    status: 'ready',
    fileSize: 3.1
  },
  {
    id: '3',
    name: 'API Reference Guide.pdf',
    pageCount: 156,
    uploadDate: new Date('2024-01-08'),
    status: 'ready',
    fileSize: 5.7
  },
  {
    id: '4',
    name: 'User Training Manual.pdf',
    pageCount: 234,
    uploadDate: new Date('2024-01-05'),
    status: 'ready',
    fileSize: 8.3
  },
  {
    id: '5',
    name: 'Security Standards.pdf',
    pageCount: 67,
    uploadDate: new Date('2024-01-01'),
    status: 'ready',
    fileSize: 2.1
  }
]

const SAMPLE_HISTORY: HistoryItem[] = [
  {
    id: '1',
    question: 'What are the key financial highlights from the annual report?',
    answer: 'The company achieved record revenue of $2.5B in 2024, representing a 15% year-over-year growth. Operating margins improved to 22% from 18% in the previous year. The company also expanded into three new markets and increased R&D spending by 25%.',
    sources: [
      { id: '1-1', documentName: 'Company Annual Report 2024.pdf', pageNumber: 12, excerpt: 'FY2024 saw unprecedented growth across all regions...' },
      { id: '1-2', documentName: 'Company Annual Report 2024.pdf', pageNumber: 45, excerpt: 'Operating margin improvements were driven by efficiency gains...' }
    ],
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    id: '2',
    question: 'How do I authenticate with the API?',
    answer: 'Authentication is done using API keys passed in the Authorization header. Generate a key from your dashboard and include it as "Authorization: Bearer YOUR_API_KEY". All requests must be made over HTTPS.',
    sources: [
      { id: '2-1', documentName: 'API Reference Guide.pdf', pageNumber: 8, excerpt: 'API authentication mechanisms...' }
    ],
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000)
  }
]

// Main App Component
export default function KnowledgeSearchApp() {
  const [sessionState, setSessionState] = useState<SessionState>({
    messages: [],
    showSources: true,
    currentTab: 'chat'
  })
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [documents, setDocuments] = useState<Document[]>(SAMPLE_DOCUMENTS)
  const [history, setHistory] = useState<HistoryItem[]>(SAMPLE_HISTORY)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const dragOverRef = useRef(false)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [sessionState.messages])

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchInput.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: searchInput,
      timestamp: new Date()
    }

    setSessionState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage]
    }))

    setSearchInput('')
    setLoading(true)

    // Simulate API call
    setTimeout(() => {
      const sampleResponses = [
        {
          content: 'Based on the knowledge base, I found relevant information. The annual report indicates that revenue grew by 15% year-over-year, reaching $2.5 billion. Operating margins improved to 22% from 18% in the previous year, driven by operational efficiencies and cost optimization initiatives.',
          sources: [
            { id: '1', documentName: 'Company Annual Report 2024.pdf', pageNumber: 12, excerpt: 'FY2024 saw unprecedented growth across all regions...' },
            { id: '2', documentName: 'Company Annual Report 2024.pdf', pageNumber: 45, excerpt: 'Operating margin improvements were driven by efficiency gains...' }
          ]
        },
        {
          content: 'The API authentication requires using bearer tokens. Include your API key in the Authorization header as "Bearer YOUR_API_KEY". All requests must use HTTPS endpoints. For more details on rate limiting and best practices, refer to the security guidelines.',
          sources: [
            { id: '3', documentName: 'API Reference Guide.pdf', pageNumber: 8, excerpt: 'API authentication mechanisms and best practices...' },
            { id: '4', documentName: 'Security Standards.pdf', pageNumber: 15, excerpt: 'Security best practices for API usage...' }
          ]
        },
        {
          content: 'The product supports multiple deployment options including cloud, on-premise, and hybrid setups. Each deployment model has specific configuration requirements outlined in the documentation. The system requires minimum 8GB RAM and supports both x86 and ARM architectures.',
          sources: [
            { id: '5', documentName: 'Product Documentation.pdf', pageNumber: 34, excerpt: 'Deployment architecture and requirements...' },
            { id: '6', documentName: 'User Training Manual.pdf', pageNumber: 56, excerpt: 'System requirements and installation procedures...' }
          ]
        }
      ]

      const response = sampleResponses[Math.floor(Math.random() * sampleResponses.length)]
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: response.content,
        sources: response.sources,
        timestamp: new Date()
      }

      setSessionState(prev => ({
        ...prev,
        messages: [...prev.messages, assistantMessage]
      }))

      // Add to history
      setHistory(prev => [
        {
          id: Date.now().toString(),
          question: searchInput,
          answer: response.content,
          sources: response.sources,
          timestamp: new Date()
        },
        ...prev
      ])

      setLoading(false)
    }, 1500)
  }

  const handleDeleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id))
  }

  const handleUploadFiles = (files: FileList) => {
    const fileArray = Array.from(files).filter(file => file.type === 'application/pdf')
    fileArray.forEach(file => {
      const newDoc: Document = {
        id: Date.now().toString() + Math.random(),
        name: file.name,
        pageCount: 0,
        uploadDate: new Date(),
        status: 'indexing',
        fileSize: file.size / (1024 * 1024)
      }
      setDocuments(prev => [...prev, newDoc])

      // Simulate indexing
      setTimeout(() => {
        setDocuments(prev =>
          prev.map(doc =>
            doc.id === newDoc.id ? { ...doc, status: 'ready', pageCount: Math.floor(Math.random() * 150) + 30 } : doc
          )
        )
      }, 2000)
    })
  }

  const toggleSourcesPanel = () => {
    setSessionState(prev => ({
      ...prev,
      showSources: !prev.showSources
    }))
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const changeTab = (tab: 'chat' | 'documents' | 'history') => {
    setSessionState(prev => ({
      ...prev,
      currentTab: tab
    }))
  }

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-0'
        } bg-slate-900 border-r border-slate-800 transition-all duration-300 flex flex-col overflow-hidden`}
      >
        <div className="p-4 border-b border-slate-800">
          <h1 className="text-xl font-bold text-blue-400 flex items-center gap-2">
            <BookOpen size={24} />
            Knowledge
          </h1>
        </div>

        <ScrollArea className="flex-1">
          <nav className="p-4 space-y-2">
            <button
              onClick={() => changeTab('chat')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                sessionState.currentTab === 'chat'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Search size={18} />
              <span>Chat</span>
            </button>
            <button
              onClick={() => changeTab('documents')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                sessionState.currentTab === 'documents'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <FileText size={18} />
              <span>Documents</span>
            </button>
            <button
              onClick={() => changeTab('history')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                sessionState.currentTab === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <History size={18} />
              <span>History</span>
            </button>
          </nav>
        </ScrollArea>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <div className="text-xs font-semibold text-slate-400 uppercase">Knowledge Base</div>
          <div className="text-sm text-slate-300">
            <div className="flex justify-between items-center">
              <span>Documents</span>
              <span className="text-blue-400 font-semibold">{documents.length}</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span>Ready</span>
              <span className="text-green-400 font-semibold">{documents.filter(d => d.status === 'ready').length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="text-lg font-semibold text-slate-200">
              {sessionState.currentTab === 'chat' && 'Knowledge Search'}
              {sessionState.currentTab === 'documents' && 'Document Management'}
              {sessionState.currentTab === 'history' && 'Query History'}
            </h2>
          </div>
          <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
            <Settings size={20} />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex">
          {/* Chat Tab */}
          {sessionState.currentTab === 'chat' && (
            <>
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Messages Area */}
                <ScrollArea className="flex-1 overflow-y-auto">
                  <div className="max-w-4xl mx-auto w-full p-6 space-y-4">
                    {sessionState.messages.length === 0 ? (
                      <div className="h-full flex items-center justify-center">
                        <div className="text-center space-y-4">
                          <div className="text-5xl text-blue-400">
                            <BookOpen size={64} className="mx-auto" />
                          </div>
                          <h3 className="text-2xl font-semibold">Welcome to Knowledge Search</h3>
                          <p className="text-slate-400 max-w-md">
                            Ask questions about your knowledge base. Your answers will include source citations from the documents.
                          </p>
                        </div>
                      </div>
                    ) : (
                      sessionState.messages.map(message => (
                        <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-2xl rounded-lg p-4 ${
                              message.type === 'user'
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-800 text-slate-100 border border-slate-700'
                            }`}
                          >
                            <p className="text-sm leading-relaxed">{message.content}</p>
                            {message.sources && message.sources.length > 0 && (
                              <div className="mt-3 pt-3 border-t border-slate-600 space-y-1">
                                <p className="text-xs font-semibold text-slate-300">Sources:</p>
                                {message.sources.map(source => (
                                  <div key={source.id} className="text-xs text-slate-400">
                                    <span className="text-blue-300">[{source.documentName}</span>
                                    <span className="text-slate-400">, Page {source.pageNumber}]</span>
                                  </div>
                                ))}
                              </div>
                            )}
                            {message.type === 'assistant' && (
                              <div className="mt-3 flex gap-2 pt-3 border-t border-slate-600">
                                <button
                                  onClick={() => copyToClipboard(message.content)}
                                  className="p-1 hover:bg-slate-700 rounded transition-colors"
                                  title="Copy"
                                >
                                  <Copy size={16} />
                                </button>
                                <button className="p-1 hover:bg-slate-700 rounded transition-colors" title="Helpful">
                                  <ThumbsUp size={16} />
                                </button>
                                <button className="p-1 hover:bg-slate-700 rounded transition-colors" title="Not helpful">
                                  <ThumbsDown size={16} />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                    {loading && (
                      <div className="flex justify-start">
                        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 flex items-center gap-2">
                          <Loader2 className="animate-spin text-blue-400" size={20} />
                          <span className="text-sm text-slate-300">Searching knowledge base...</span>
                        </div>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                {/* Search Input */}
                <div className="border-t border-slate-800 bg-slate-900 p-6">
                  <form onSubmit={handleSearch} className="max-w-4xl mx-auto">
                    <div className="flex gap-2">
                      <Input
                        value={searchInput}
                        onChange={e => setSearchInput(e.target.value)}
                        placeholder="Ask a question about your knowledge base..."
                        className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500 h-12 focus:border-blue-400 focus:ring-blue-400"
                        disabled={loading}
                      />
                      <Button
                        type="submit"
                        disabled={loading || !searchInput.trim()}
                        className="bg-blue-600 hover:bg-blue-700 text-white h-12 px-6"
                      >
                        {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={toggleSourcesPanel}
                        className="bg-slate-800 border-slate-700 text-white hover:bg-slate-700 h-12"
                      >
                        {sessionState.showSources ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </Button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Sources Panel */}
              {sessionState.showSources && (
                <div className="w-80 border-l border-slate-800 bg-slate-900 flex flex-col overflow-hidden">
                  <div className="p-4 border-b border-slate-800">
                    <h3 className="font-semibold text-slate-200">Sources</h3>
                  </div>
                  <ScrollArea className="flex-1">
                    <div className="p-4 space-y-3">
                      {sessionState.messages.length === 0 ? (
                        <p className="text-xs text-slate-500 text-center py-8">Sources will appear here when you search</p>
                      ) : (
                        sessionState.messages
                          .filter(m => m.sources && m.sources.length > 0)
                          .flatMap(m => m.sources || [])
                          .map(source => (
                            <Card key={source.id} className="bg-slate-800 border-slate-700">
                              <CardContent className="p-3 space-y-2">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="flex-1">
                                    <p className="text-xs font-semibold text-blue-300 truncate">{source.documentName}</p>
                                    <p className="text-xs text-slate-400 mt-1">Page {source.pageNumber}</p>
                                  </div>
                                  <FileText size={14} className="text-slate-500 flex-shrink-0 mt-1" />
                                </div>
                                <p className="text-xs text-slate-300 line-clamp-2">{source.excerpt}</p>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="w-full h-8 text-xs text-blue-400 hover:bg-slate-700"
                                >
                                  View Source
                                </Button>
                              </CardContent>
                            </Card>
                          ))
                      )}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </>
          )}

          {/* Documents Tab */}
          {sessionState.currentTab === 'documents' && (
            <div className="flex-1 overflow-auto">
              <div className="max-w-6xl mx-auto p-6 space-y-6">
                {/* Upload Zone */}
                <div
                  onDragOver={e => {
                    e.preventDefault()
                    dragOverRef.current = true
                  }}
                  onDragLeave={() => {
                    dragOverRef.current = false
                  }}
                  onDrop={e => {
                    e.preventDefault()
                    dragOverRef.current = false
                    if (e.dataTransfer.files) {
                      handleUploadFiles(e.dataTransfer.files)
                    }
                  }}
                  className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    dragOverRef.current ? 'border-blue-400 bg-blue-400 bg-opacity-10' : 'border-slate-700 hover:border-slate-600'
                  }`}
                >
                  <Upload className="mx-auto mb-3 text-slate-400" size={32} />
                  <h3 className="font-semibold mb-1">Upload Documents</h3>
                  <p className="text-sm text-slate-400 mb-4">Drag and drop PDF files here, or click to browse</p>
                  <label className="cursor-pointer">
                    <Button className="bg-blue-600 hover:bg-blue-700">
                      <Plus size={18} className="mr-2" />
                      Upload PDFs
                    </Button>
                    <input
                      type="file"
                      multiple
                      accept=".pdf"
                      className="hidden"
                      onChange={e => {
                        if (e.target.files) {
                          handleUploadFiles(e.target.files)
                        }
                      }}
                    />
                  </label>
                </div>

                {/* Documents Grid */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Your Documents ({documents.length})</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map(doc => (
                      <Card key={doc.id} className="bg-slate-800 border-slate-700 flex flex-col overflow-hidden">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <CardTitle className="text-base text-slate-200 truncate">{doc.name}</CardTitle>
                              <CardDescription className="text-slate-400 text-xs mt-1">
                                {doc.pageCount} pages • {doc.fileSize.toFixed(1)} MB
                              </CardDescription>
                            </div>
                            <FileText className="text-slate-500 flex-shrink-0" size={20} />
                          </div>
                        </CardHeader>
                        <CardContent className="flex-1 space-y-3">
                          <div>
                            {doc.status === 'indexing' && (
                              <>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-xs text-slate-400">Indexing...</span>
                                  <Loader2 className="animate-spin text-blue-400" size={14} />
                                </div>
                                <Progress value={65} className="h-1 bg-slate-700" />
                              </>
                            )}
                            {doc.status === 'ready' && (
                              <Badge className="bg-green-600 text-white">Ready</Badge>
                            )}
                            {doc.status === 'failed' && (
                              <Badge className="bg-red-600 text-white">Failed</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-400">
                            <Clock size={12} />
                            <span>{doc.uploadDate.toLocaleDateString()}</span>
                          </div>
                        </CardContent>
                        <div className="border-t border-slate-700 p-3 flex gap-2">
                          <Button variant="ghost" size="sm" className="flex-1 h-8 text-xs text-blue-400 hover:bg-slate-700">
                            <Eye size={14} className="mr-1" />
                            View
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="flex-1 h-8 text-xs text-red-400 hover:bg-red-400 hover:bg-opacity-10"
                          >
                            <Trash2 size={14} className="mr-1" />
                            Delete
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* History Tab */}
          {sessionState.currentTab === 'history' && (
            <div className="flex-1 overflow-auto">
              <div className="max-w-3xl mx-auto p-6 space-y-4">
                <div className="flex gap-2 mb-4">
                  <Input
                    placeholder="Search history..."
                    className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                  />
                  <Button variant="outline" className="bg-slate-800 border-slate-700 text-white">
                    <Search size={18} />
                  </Button>
                </div>

                {history.map(item => (
                  <Card key={item.id} className="bg-slate-800 border-slate-700 cursor-pointer hover:border-slate-600 transition-colors">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-slate-200 text-sm">{item.question}</h4>
                          <p className="text-sm text-slate-400 mt-2 line-clamp-2">{item.answer}</p>
                        </div>
                        <ChevronRight className="text-slate-500 flex-shrink-0 mt-1" size={20} />
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Clock size={12} />
                          <span>{item.timestamp.toLocaleString()}</span>
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {item.sources.length} source{item.sources.length !== 1 ? 's' : ''}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
