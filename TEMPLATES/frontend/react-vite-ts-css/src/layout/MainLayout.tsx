import React from "react";
import { Outlet } from "react-router-dom";
import "./MainLayout.css";

/**
 * Layout principal da aplicação.
 * Funciona como moldura estrutural compartilhada entre as páginas.
 */
export const MainLayout: React.FC = () => {
  return (
    <div className="main-layout">
      <header className="main-layout__header">
        <h1 className="main-layout__title">__PROJECT_NAME__</h1>
        <span className="main-layout__badge">Layout Base</span>
      </header>

      {/* Conteúdo dinâmico das rotas filhas */}
      <main className="main-layout__content">
        <Outlet />
      </main>

      <footer className="main-layout__footer">__PROJECT_NAME__</footer>
    </div>
  );
};

export default MainLayout;
