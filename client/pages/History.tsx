import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useIdCard, IdCardInfo } from '@/hooks/useIdCard';
import { Button } from '@/components/ui/button';
import { AlertCircle, Loader, Home, Trash2, FileText, Calendar } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface SavedIdCard extends IdCardInfo {
  id: number;
  created_at: string;
}

export default function History() {
  const { user } = useAuth();
  const { getAllCardInfos, deleteCardInfo, loading } = useIdCard();
  const [cards, setCards] = useState<SavedIdCard[]>([]);
  const [error, setError] = useState('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCards();
  }, []);

  const fetchCards = async () => {
    try {
      setError('');
      const data = await getAllCardInfos();
      setCards(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cards');
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    setError('');

    try {
      await deleteCardInfo(id);
      setCards(cards.filter((card) => card.id !== id));
      setDeleteId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete card');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-card">
      {/* Background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
      </div>

      {/* Header */}
      <header className="glass border-b border-border/50 sticky top-0 z-40 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Saved ID Cards</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage your ID card records</p>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button className="gap-2 gradient-primary">
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">Back to Dashboard</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="flex items-center gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20 mb-8">
            <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {loading && !cards.length ? (
          <div className="flex items-center justify-center py-16">
            <Loader className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : cards.length === 0 ? (
          <div className="glass p-8 rounded-xl text-center py-16">
            <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
            <p className="text-foreground font-medium mb-2">No saved ID cards yet</p>
            <p className="text-muted-foreground text-sm mb-6">
              Start by extracting and saving your first ID card
            </p>
            <Link to="/dashboard">
              <Button className="gradient-primary">Extract ID Card</Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6">
            {cards.map((card) => (
              <div
                key={card.id}
                className="glass p-6 rounded-xl border border-border/50 hover:border-primary/30 transition-all"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  {/* Basic Info */}
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                      Full Name
                    </p>
                    <p className="text-foreground font-semibold">
                      {card.surname} {card.name}
                    </p>
                    <p className="text-sm text-muted-foreground">{card.patronymic}</p>
                  </div>

                  {/* Birth Info */}
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                      Date of Birth
                    </p>
                    <p className="text-foreground font-semibold">{card.date_of_birth}</p>
                    <p className="text-sm text-muted-foreground">{card.gender}</p>
                  </div>

                  {/* Card Info */}
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                      Card Number
                    </p>
                    <p className="text-foreground font-semibold font-mono">{card.card_number}</p>
                    <p className="text-sm text-muted-foreground">Issued: {card.date_of_issue}</p>
                  </div>

                  {/* Validity */}
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase mb-1">
                      Expires
                    </p>
                    <p className="text-foreground font-semibold">{card.date_of_expiry}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(card.created_at)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/30">
                  {deleteId === card.id ? (
                    <>
                      <p className="text-sm text-muted-foreground">Delete this card?</p>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(card.id)}
                        disabled={deleting}
                      >
                        {deleting ? (
                          <>
                            <Loader className="w-3 h-3 mr-1 animate-spin" />
                            Deleting...
                          </>
                        ) : (
                          'Confirm Delete'
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDeleteId(null)}
                        disabled={deleting}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeleteId(card.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
