import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useIdCard, IdCardInfo } from '@/hooks/useIdCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, Loader, Upload, Save, FileText, History } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const { extractCardInfo, saveCardInfo, loading } = useIdCard();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [cardData, setCardData] = useState<IdCardInfo | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [stage, setStage] = useState<'upload' | 'edit'>('upload');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setFile(selectedFile);
    setError('');
    setSuccess('');

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleExtract = async () => {
    if (!file) {
      setError('Please select an image file');
      return;
    }

    setError('');
    setSuccess('');

    try {
      const data = await extractCardInfo(file);
      setCardData(data);
      setStage('edit');
      setSuccess('ID card information extracted successfully!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract card information');
    }
  };

  const handleFieldChange = (field: keyof IdCardInfo, value: string) => {
    if (cardData) {
      setCardData({ ...cardData, [field]: value });
    }
  };

  const handleSave = async () => {
    if (!cardData) {
      setError('No card data to save');
      return;
    }

    setError('');
    setSuccess('');

    try {
      await saveCardInfo(cardData);
      setSuccess('ID card information saved successfully!');
      setTimeout(() => {
        setFile(null);
        setPreview('');
        setCardData(null);
        setStage('upload');
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save card information');
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview('');
    setCardData(null);
    setError('');
    setSuccess('');
    setStage('upload');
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
            <h1 className="text-2xl font-bold text-foreground">ID Card Manager</h1>
            <p className="text-sm text-muted-foreground mt-1">Welcome, {user?.firstname} {user?.lastname}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/history">
              <Button variant="outline" className="gap-2">
                <History className="w-4 h-4" />
                <span className="hidden sm:inline">History</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column - Upload and Preview */}
          <div>
            <div className="glass p-8 rounded-xl space-y-6">
              <div className="flex items-center gap-3">
                <Upload className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">Upload ID Card</h2>
              </div>

              {/* File Upload */}
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={loading || stage === 'edit'}
                  className="hidden"
                  id="file-input"
                />
                <label
                  htmlFor="file-input"
                  className="flex items-center justify-center w-full h-48 border-2 border-dashed border-border/50 rounded-lg hover:border-primary/50 transition-colors cursor-pointer bg-card/50"
                >
                  <div className="text-center">
                    {preview ? (
                      <>
                        <img src={preview} alt="Preview" className="h-40 w-auto mx-auto rounded-lg" />
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm font-medium text-foreground">Drop your ID card image here</p>
                        <p className="text-xs text-muted-foreground mt-1">PNG, JPG or other image formats</p>
                      </>
                    )}
                  </div>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                {stage === 'upload' && (
                  <Button
                    onClick={handleExtract}
                    disabled={!file || loading}
                    className="flex-1 gradient-primary font-semibold"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      <>
                        <FileText className="w-4 h-4 mr-2" />
                        Extract Information
                      </>
                    )}
                  </Button>
                )}
                {stage === 'edit' && (
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    disabled={loading}
                    className="flex-1"
                  >
                    Upload New Card
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Card Information */}
          <div>
            <div className="glass p-8 rounded-xl space-y-6">
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-semibold text-foreground">Card Information</h2>
              </div>

              {/* Messages */}
              {error && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              {success && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-primary/10 border border-primary/20">
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                  <p className="text-sm text-primary">{success}</p>
                </div>
              )}

              {!cardData ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                  <p className="text-muted-foreground">No card data extracted yet</p>
                  <p className="text-sm text-muted-foreground/70 mt-2">Upload and extract an ID card to get started</p>
                </div>
              ) : (
                <div className="space-y-5 max-h-96 overflow-y-auto">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase">Surname</Label>
                      <Input
                        value={cardData.surname}
                        onChange={(e) => handleFieldChange('surname', e.target.value)}
                        disabled={loading}
                        className="bg-input/50 border-border/50 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase">Name</Label>
                      <Input
                        value={cardData.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        disabled={loading}
                        className="bg-input/50 border-border/50 focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase">Patronymic</Label>
                    <Input
                      value={cardData.patronymic}
                      onChange={(e) => handleFieldChange('patronymic', e.target.value)}
                      disabled={loading}
                      className="bg-input/50 border-border/50 focus:border-primary"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase">Date of Birth</Label>
                      <Input
                        value={cardData.date_of_birth}
                        onChange={(e) => handleFieldChange('date_of_birth', e.target.value)}
                        disabled={loading}
                        className="bg-input/50 border-border/50 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase">Gender</Label>
                      <Input
                        value={cardData.gender}
                        onChange={(e) => handleFieldChange('gender', e.target.value)}
                        disabled={loading}
                        className="bg-input/50 border-border/50 focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase">Date of Issue</Label>
                      <Input
                        value={cardData.date_of_issue}
                        onChange={(e) => handleFieldChange('date_of_issue', e.target.value)}
                        disabled={loading}
                        className="bg-input/50 border-border/50 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-semibold text-muted-foreground uppercase">Date of Expiry</Label>
                      <Input
                        value={cardData.date_of_expiry}
                        onChange={(e) => handleFieldChange('date_of_expiry', e.target.value)}
                        disabled={loading}
                        className="bg-input/50 border-border/50 focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-muted-foreground uppercase">Card Number</Label>
                    <Input
                      value={cardData.card_number}
                      onChange={(e) => handleFieldChange('card_number', e.target.value)}
                      disabled={loading}
                      className="bg-input/50 border-border/50 focus:border-primary"
                    />
                  </div>

                  <Button
                    onClick={handleSave}
                    disabled={loading}
                    className="w-full gradient-primary font-semibold h-10 mt-6"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save Information
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
