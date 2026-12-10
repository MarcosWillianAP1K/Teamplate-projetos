import React from "react";
import type { ItemExemplo } from "../types/exemplo.types";
import "./CardExemplo.css";

export interface CardExemploProps {
  item: ItemExemplo;
}

export const CardExemplo: React.FC<CardExemploProps> = ({ item }) => {
  return (
    <div className="card-exemplo">
      <div className="card-exemplo__top">
        <span className="card-exemplo__categoria">{item.categoria}</span>
        <span className="card-exemplo__status">Ativo</span>
      </div>
      <h3 className="card-exemplo__nome">{item.nome}</h3>
      <p className="card-exemplo__descricao">{item.descricao || "Sem descrição informada."}</p>
    </div>
  );
};

export default CardExemplo;
