import { useEffect, useState } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';
import { MessageSquare, Bot, User, Clock, Search, ChevronRight } from 'lucide-react';

const AdminConversationsPage = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedConvo, setSelectedConvo] = useState(null);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await api.get('/chat/conversations');
        setConversations(res.data.data);
      } catch (err) {
        console.error('No endpoint or error', err);
        // Mock data if endpoint doesn't exist
        setConversations([
          { _id: '1', user: { firstName: 'Ahmed', lastName: 'Benali' }, messages: [{ role: 'user', content: 'Quels sont les frais ?' }, { role: 'assistant', content: 'Les frais sont...' }], updatedAt: new Date().toISOString() },
          { _id: '2', user: { firstName: 'Sara', lastName: 'Tazi' }, messages: [{ role: 'user', content: 'Comment postuler ?' }, { role: 'assistant', content: 'Pour postuler, allez dans...' }], updatedAt: new Date().toISOString() }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchConversations();
  }, []);

  return (
    <AdminLayout>
      <div className="space-y-5 h-[calc(100vh-120px)] flex flex-col">
        <div>
          <h1 className="section-title">Conversations IA</h1>
          <p className="section-subtitle">Historique des interactions entre les prospects et l'assistant E.V.A</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 overflow-hidden">
          {/* List */}
          <div className="card !p-0 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-charcoal-50 flex items-center gap-3">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-charcoal-300" />
                <input type="text" placeholder="Rechercher..." className="input pl-9 py-2 text-sm" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-charcoal-50">
              {loading ? (
                <div className="p-8 text-center text-charcoal-400">Chargement...</div>
              ) : conversations.map(c => (
                <div 
                  key={c._id} 
                  onClick={() => setSelectedConvo(c)}
                  className={`p-4 cursor-pointer transition-all hover:bg-charcoal-50 ${selectedConvo?._id === c._id ? 'bg-primary-50 border-l-4 border-primary-500' : 'border-l-4 border-transparent'}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-semibold text-charcoal-800 text-sm">{c.user?.firstName} {c.user?.lastName || 'Anonyme'}</h4>
                    <span className="text-[10px] text-charcoal-400 flex items-center gap-1"><Clock size={10} /> {new Date(c.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-charcoal-500 truncate">{c.messages?.[c.messages.length - 1]?.content || 'Nouvelle conversation'}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-2 card !p-0 flex flex-col overflow-hidden bg-charcoal-50/30">
            {selectedConvo ? (
              <>
                <div className="p-4 bg-white border-b border-charcoal-50 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-charcoal-700 to-charcoal-800 flex items-center justify-center text-white font-bold">
                      {selectedConvo.user?.firstName?.[0] || 'A'}
                    </div>
                    <div>
                      <h3 className="font-bold text-charcoal-900">{selectedConvo.user?.firstName} {selectedConvo.user?.lastName || 'Prospect Anonyme'}</h3>
                      <p className="text-xs text-charcoal-400">{selectedConvo.messages?.length || 0} messages échangés</p>
                    </div>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {selectedConvo.messages?.map((msg, i) => (
                    <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white flex-shrink-0 ${msg.role === 'user' ? 'bg-charcoal-700' : 'bg-primary-500'}`}>
                        {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                      </div>
                      <div className={`px-4 py-3 rounded-2xl text-sm max-w-[75%] ${msg.role === 'user' ? 'bg-charcoal-800 text-white rounded-tr-sm' : 'bg-white border border-charcoal-100 text-charcoal-700 rounded-tl-sm shadow-sm'}`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-charcoal-400">
                <MessageSquare size={48} className="mb-4 opacity-20" />
                <p>Sélectionnez une conversation pour l'afficher</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminConversationsPage;
