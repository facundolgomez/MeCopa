"use client";

import type { User } from "@supabase/supabase-js";
import { LogOut, Plus, UserX } from "lucide-react";
import { useState } from "react";
import { displayName } from "@/lib/user";
import Avatar from "./Avatar";

export default function Header({
  user,
  onPublish,
  onLogin,
  onLogout,
  onDeleteAccount,
}: {
  user: User | null;
  onPublish: () => void;
  onLogin: () => void;
  onLogout: () => void;
  onDeleteAccount: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const name = displayName(user);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <h1 className="font-display text-xl font-extrabold sm:text-2xl leading-none tracking-tight">
            MeCopa<span className="text-accent">.</span>
          </h1>
          <p className="mt-1 truncate text-xs text-muted sm:text-sm">Armá tu finde en Rosario</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={onPublish}
            className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-2 sm:px-4 text-sm font-semibold text-on-accent transition hover:bg-accent-hover"
          >
            <Plus className="h-4 w-4" />
            <span>Publicar plan</span>
          </button>

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex rounded-full ring-line transition hover:ring-2"
                aria-label="Tu cuenta"
              >
                <Avatar name={name} url={user.user_metadata?.avatar_url as string} size={36} />
              </button>
              {menuOpen && (
                <div className="animate-pop absolute right-0 mt-2 w-56 rounded-2xl border border-line bg-bg p-2 shadow-lg">
                  <p className="truncate px-3 py-2 text-sm font-medium">{name}</p>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-surface"
                  >
                    <LogOut className="h-4 w-4" /> Cerrar sesión
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onDeleteAccount();
                    }}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-muted hover:bg-surface hover:text-accent"
                  >
                    <UserX className="h-4 w-4" /> Eliminar mi cuenta
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onLogin}
              className="rounded-full border border-line px-3 py-2 text-sm sm:px-4 font-medium transition hover:bg-surface"
            >
              Ingresar
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
