import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function Home() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
    country: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSignatures, setShowSignatures] = useState(false);

  const signMutation = trpc.petition.sign.useMutation();
  const { data: signatures, isLoading: signaturesLoading } = trpc.petition.getAll.useQuery();
  const { data: count, isLoading: countLoading } = trpc.petition.getCount.useQuery();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await signMutation.mutateAsync(formData);
      toast.success("Assinatura registrada com sucesso!");
      setFormData({ name: "", email: "", message: "", country: "" });
      // Refresh signatures list
      window.location.reload();
    } catch (error: any) {
      if (error.data?.code === "CONFLICT") {
        toast.error("Este email já foi assinado");
      } else {
        toast.error("Erro ao assinar a petição");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
      {/* Header */}
      <header className="bg-white border-b border-red-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-red-600">⚠️ Petição contra Brainrots</h1>
          <p className="text-gray-600 mt-2">Junte-se a milhares de pessoas contra a deterioração cerebral</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <section className="mb-16">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Diga Não aos Brainrots
              </h2>
              <p className="text-lg text-gray-700 mb-4">
                Brainrots são comportamentos que deterioram nossa capacidade cognitiva. Essa petição busca conscientizar a população sobre os riscos de hábitos que prejudicam nossa saúde mental e intelectual.
              </p>
              <p className="text-lg text-gray-700 mb-6">
                Assine agora e faça parte do movimento global contra a deterioração cerebral!
              </p>
              <div className="bg-red-100 border-l-4 border-red-600 p-4 rounded">
                <p className="text-red-800 font-semibold">
                  🔥 {countLoading ? "..." : String(count)} pessoas já assinaram!
                </p>
              </div>
            </div>
            <div className="bg-red-100 rounded-lg p-8 text-center">
              <div className="text-6xl mb-4">🧠</div>
              <p className="text-xl font-semibold text-red-600">
                Proteja sua mente
              </p>
              <p className="text-gray-700 mt-2">
                Juntos podemos criar uma comunidade mais consciente e saudável
              </p>
            </div>
          </div>
        </section>

        {/* Signature Form */}
        <section className="mb-16">
          <Card className="max-w-2xl mx-auto p-8 border-2 border-red-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Assine a Petição</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome *
                </label>
                <Input
                  type="text"
                  placeholder="Seu nome completo"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  País (opcional)
                </label>
                <Input
                  type="text"
                  placeholder="Seu país"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mensagem (opcional)
                </label>
                <Textarea
                  placeholder="Por que você assina essa petição?"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  disabled={isSubmitting}
                  rows={4}
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Assinando...
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Assinar Petição
                  </>
                )}
              </Button>
            </form>
          </Card>
        </section>

        {/* Signatures List */}
        <section>
          <div className="mb-6">
            <Button
              onClick={() => setShowSignatures(!showSignatures)}
              variant="outline"
              className="w-full md:w-auto border-red-300 text-red-600 hover:bg-red-50"
            >
              {showSignatures ? "Ocultar Assinantes" : "Ver Todos os Assinantes"}
            </Button>
          </div>

          {showSignatures && (
            <div className="grid md:grid-cols-2 gap-4">
              {signaturesLoading ? (
                <div className="col-span-2 text-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-red-600" />
                </div>
              ) : signatures && signatures.length > 0 ? (
                signatures.map((sig) => (
                  <Card
                    key={sig.id}
                    className="p-4 border-l-4 border-red-400 hover:shadow-lg transition"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-1" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 truncate">{sig.name}</p>
                        <p className="text-sm text-gray-500 truncate">{sig.email}</p>
                        {sig.country && (
                          <p className="text-sm text-gray-600 mt-1">📍 {sig.country}</p>
                        )}
                        {sig.message && (
                          <p className="text-sm text-gray-700 mt-2 italic">
                            "{sig.message}"
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-2">
                          {new Date(sig.createdAt).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="col-span-2 text-center py-8 text-gray-500">
                  <AlertCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Nenhuma assinatura ainda. Seja o primeiro!</p>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20 py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="mb-2">
            Petição contra Brainrots - Juntos por uma mente mais saudável
          </p>
          <p className="text-gray-400 text-sm">
            Esta petição é um movimento global pela conscientização
          </p>
        </div>
      </footer>
    </div>
  );
}
