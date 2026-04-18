import React, { useEffect, useState } from 'react';
import { Plus, CreditCard as Edit2, Film, Star, Clock, Search, Filter } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { Input, Select, Textarea } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { supabase } from '../../lib/supabase';
import { Movie } from '../../types';
import { formatDate, formatDuration, getStatusColor } from '../../lib/utils';

const statusOptions = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'now_showing', label: 'Now Showing' },
  { value: 'ended', label: 'Ended' },
];

const ratingOptions = [
  { value: 'U', label: 'U - Universal' },
  { value: 'UA', label: 'UA - Universal Adult' },
  { value: 'A', label: 'A - Adults Only' },
  { value: 'S', label: 'S - Restricted' },
];

const languageOptions = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'Hindi' },
  { value: 'Tamil', label: 'Tamil' },
  { value: 'Telugu', label: 'Telugu' },
  { value: 'Malayalam', label: 'Malayalam' },
  { value: 'Kannada', label: 'Kannada' },
  { value: 'Bengali', label: 'Bengali' },
  { value: 'Marathi', label: 'Marathi' },
  { value: 'Japanese', label: 'Japanese' },
  { value: 'Korean', label: 'Korean' },
];

const emptyForm = {
  title: '',
  description: '',
  duration_minutes: 120,
  genre: '',
  language: 'English',
  release_date: '',
  cast_members: '',
  director: '',
  rating: 'UA',
  imdb_score: 7.0,
  poster_url: '',
  trailer_url: '',
  status: 'upcoming',
};

export const MoviesPage: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [filtered, setFiltered] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Movie | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchMovies = async () => {
    setLoading(true);
    const { data } = await supabase.from('movies').select('*').order('created_at', { ascending: false });
    setMovies(data || []);
    setFiltered(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchMovies(); }, []);

  useEffect(() => {
    let result = movies;
    if (search) result = result.filter(m => m.title.toLowerCase().includes(search.toLowerCase()) || m.director.toLowerCase().includes(search.toLowerCase()));
    if (statusFilter !== 'all') result = result.filter(m => m.status === statusFilter);
    setFiltered(result);
  }, [search, statusFilter, movies]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError('');
    setModalOpen(true);
  };

  const openEdit = (movie: Movie) => {
    setEditing(movie);
    setForm({
      title: movie.title,
      description: movie.description,
      duration_minutes: movie.duration_minutes,
      genre: movie.genre.join(', '),
      language: movie.language,
      release_date: movie.release_date || '',
      cast_members: movie.cast_members.join(', '),
      director: movie.director,
      rating: movie.rating,
      imdb_score: movie.imdb_score,
      poster_url: movie.poster_url,
      trailer_url: movie.trailer_url,
      status: movie.status,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.title) { setError('Title is required'); return; }
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      genre: form.genre.split(',').map(g => g.trim()).filter(Boolean),
      cast_members: form.cast_members.split(',').map(c => c.trim()).filter(Boolean),
      updated_at: new Date().toISOString(),
    };
    if (editing) {
      const { error } = await supabase.from('movies').update(payload).eq('id', editing.id);
      if (error) { setError(error.message); setSaving(false); return; }
    } else {
      const { error } = await supabase.from('movies').insert(payload);
      if (error) { setError(error.message); setSaving(false); return; }
    }
    setSaving(false);
    setModalOpen(false);
    fetchMovies();
  };

  const statusBadgeVariant = (status: string) => {
    if (status === 'now_showing') return 'success';
    if (status === 'upcoming') return 'info';
    return 'default';
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6 border-b border-slate-100">
          <div>
            <h3 className="font-semibold text-slate-900">Movie Catalog</h3>
            <p className="text-sm text-slate-500">{filtered.length} movies found</p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search movies..."
                className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 w-full sm:w-52"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Status</option>
              <option value="now_showing">Now Showing</option>
              <option value="upcoming">Upcoming</option>
              <option value="ended">Ended</option>
            </select>
            <Button onClick={openCreate} icon={<Plus className="w-4 h-4" />}>Add Movie</Button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">Loading movies...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 p-6">
            {filtered.map(movie => (
              <div key={movie.id} className="group border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-all">
                <div className="relative">
                  <img
                    src={movie.poster_url || 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?w=400'}
                    alt={movie.title}
                    className="w-full h-52 object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge variant={statusBadgeVariant(movie.status)}>
                      {movie.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full font-medium">{movie.rating}</div>
                  <button
                    onClick={() => openEdit(movie)}
                    className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    <Edit2 className="w-6 h-6 text-white" />
                  </button>
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-slate-900 text-sm leading-tight mb-1 line-clamp-1">{movie.title}</h4>
                  <p className="text-xs text-slate-500 mb-2">{movie.director} &bull; {movie.language}</p>
                  <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatDuration(movie.duration_minutes)}
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {movie.imdb_score}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {movie.genre.slice(0, 2).map(g => (
                      <span key={g} className="text-xs px-2 py-0.5 bg-blue-50 text-blue-600 rounded-full">{g}</span>
                    ))}
                    {movie.genre.length > 2 && <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded-full">+{movie.genre.length - 2}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Movie' : 'Add New Movie'} size="2xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Add Movie'}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Movie Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required className="col-span-2" />
            <Input label="Director" value={form.director} onChange={e => setForm(f => ({ ...f, director: e.target.value }))} />
            <Select label="Language" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))} options={languageOptions} />
            <Input label="Duration (minutes)" value={form.duration_minutes} onChange={e => setForm(f => ({ ...f, duration_minutes: parseInt(e.target.value) || 120 }))} type="number" min={1} />
            <Input label="Release Date" value={form.release_date} onChange={e => setForm(f => ({ ...f, release_date: e.target.value }))} type="date" />
            <Select label="Rating" value={form.rating} onChange={e => setForm(f => ({ ...f, rating: e.target.value }))} options={ratingOptions} />
            <Input label="IMDB Score" value={form.imdb_score} onChange={e => setForm(f => ({ ...f, imdb_score: parseFloat(e.target.value) || 0 }))} type="number" min={0} max={10} step={0.1} />
            <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} options={statusOptions} />
          </div>
          <Input label="Genres (comma separated)" value={form.genre} onChange={e => setForm(f => ({ ...f, genre: e.target.value }))} placeholder="Action, Drama, Thriller" />
          <Input label="Cast (comma separated)" value={form.cast_members} onChange={e => setForm(f => ({ ...f, cast_members: e.target.value }))} placeholder="Actor 1, Actor 2, Actor 3" />
          <Input label="Poster URL" value={form.poster_url} onChange={e => setForm(f => ({ ...f, poster_url: e.target.value }))} placeholder="https://..." />
          <Input label="Trailer URL" value={form.trailer_url} onChange={e => setForm(f => ({ ...f, trailer_url: e.target.value }))} placeholder="https://youtube.com/..." />
          <Textarea label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} placeholder="Movie synopsis..." />
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </Modal>
    </div>
  );
};
