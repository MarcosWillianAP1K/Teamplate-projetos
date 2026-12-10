import React, { useEffect, useState } from 'react';
import { Button } from '@/shared/components/ui';
import { CardExemplo } from '../components/CardExemplo';
import { exemploService } from '../services/exemplo.service';
import type { ItemExemplo } from '../types/exemplo.types';
import './ExemploPage.css';

export const ExemploPage: React.FC = () => {
  const [itens, setItens] = useState<ItemExemplo[]>([]);
  const [loading, setLoading] = useState(true);

  const carregarItens = async () => {
    setLoading(true);
    const dados = await exemploService.listar();
    setItens(dados);
    setLoading(false);
  };

  useEffect(() => {
    carregarItens();
  }, []);

  return (
    <div className="exemplo-page">
      {/* Bloco de Título e Ação */}
      <div className="exemplo-page__header">
        <div>
          <h2 className="exemplo-page__title">Feature Exemplo</h2>
          <p className="exemplo-page__subtitle">
            Estrutura base da feature (Página → Componente → Service → API).
          </p>
        </div>
        <Button onClick={carregarItens}>
          Atualizar
        </Button>
      </div>

      {/* Bloco de Conteúdo */}
      <div className="exemplo-page__panel">
        <h3 className="exemplo-page__panel-title">
          Itens Cadastrados
        </h3>

        {loading ? (
          <p className="exemplo-page__loading">Carregando itens...</p>
        ) : (
          <div className="exemplo-page__grid">
            {itens.map((item) => (
              <CardExemplo key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExemploPage;
