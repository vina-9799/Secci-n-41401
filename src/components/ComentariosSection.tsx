import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CornerDownRight,
  Frown,
  Heart,
  Lock,
  MessageSquare,
  Send,
  ThumbsDown,
  Trash2,
  X,
} from 'lucide-react';
import {
  auth,
  deleteWallComment,
  isAdminEmail,
  postWallComment,
  subscribeToWallComments,
  toggleCommentReaction,
} from '../firebase';
import type { ReactionType, UserProfile, WallComment } from '../types';
import { AvatarBadge } from './AvatarBadge';
import { PageNavFooter } from './PageNavFooter';
import { ForumBrainCharacter } from './WatermarkIllustrations';

interface ComentariosSectionProps {
  user: UserProfile | null;
  onBack: () => void;
  onGoHome: () => void;
}

const REACTION_OPTIONS: {
  id: ReactionType;
  label: string;
  activeClass: string;
}[] = [
  {
    id: 'love',
    label: 'Me encanta',
    activeClass: 'bg-rose-50 border-rose-300 text-rose-700',
  },
  {
    id: 'dislike',
    label: 'Me desagrada',
    activeClass: 'bg-[#DCEAF7] border-breonneBlue text-spaceAngel',
  },
  {
    id: 'sad',
    label: 'Me entristece',
    activeClass: 'bg-yorkPlum/45 border-tiffanyStone text-moradoProfundo',
  },
];

function formatCommentDate(ms: number): string {
  try {
    return new Intl.DateTimeFormat('es-VE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(ms));
  } catch {
    return '';
  }
}

function ReactionIcon({ type }: { type: ReactionType }) {
  if (type === 'love') return <Heart className="w-3.5 h-3.5" />;
  if (type === 'dislike') return <ThumbsDown className="w-3.5 h-3.5" />;
  return <Frown className="w-3.5 h-3.5" />;
}

export function ComentariosSection({
  user,
  onBack,
  onGoHome,
}: ComentariosSectionProps) {
  const [comments, setComments] = useState<WallComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replySubmitting, setReplySubmitting] = useState(false);

  const [reactingKey, setReactingKey] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.id || !user.emailVerified || !auth.currentUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsubscribe = subscribeToWallComments(
      (items) => {
        setComments(items);
        setLoading(false);
        setErrorMsg(null);
      },
      () => {
        setLoading(false);
        setErrorMsg('No se pudieron cargar los mensajes del foro en este momento.');
      },
    );
    return () => unsubscribe();
  }, [user?.id, user?.emailVerified]);

  const { rootPosts, repliesByParent } = useMemo(() => {
    const roots: WallComment[] = [];
    const grouped: Record<string, WallComment[]> = {};

    for (const item of comments) {
      if (!item.parentId) {
        roots.push(item);
      } else {
        if (!grouped[item.parentId]) grouped[item.parentId] = [];
        grouped[item.parentId].push(item);
      }
    }

    // Orden cronológico ascendente dentro de cada hilo de respuestas
    for (const key of Object.keys(grouped)) {
      grouped[key].sort((a, b) => a.createdAtMs - b.createdAtMs);
    }

    return { rootPosts: roots, repliesByParent: grouped };
  }, [comments]);

  const handleCreatePost = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = message.trim();
    if (!trimmed) {
      setErrorMsg('Escribe un mensaje antes de publicarlo.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      await postWallComment({
        authorName: user.name,
        authorRole: user.role,
        avatarId: user.avatarId,
        parentId: '',
        message: trimmed,
      });
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo publicar tu mensaje.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateReply = async (e: FormEvent, parentId: string) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = replyText.trim();
    if (!trimmed) {
      setErrorMsg('Escribe una respuesta antes de enviarla.');
      return;
    }

    setErrorMsg(null);
    setReplySubmitting(true);
    try {
      await postWallComment({
        authorName: user.name,
        authorRole: user.role,
        avatarId: user.avatarId,
        parentId,
        message: trimmed,
      });
      setReplyText('');
      setReplyingToId(null);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo enviar tu respuesta.',
      );
    } finally {
      setReplySubmitting(false);
    }
  };

  const handleReaction = async (item: WallComment, type: ReactionType) => {
    if (!user?.id) return;
    const currentReaction = item.reactions[user.id] || null;
    const nextReaction = currentReaction === type ? null : type;

    setErrorMsg(null);
    setReactingKey(`${item.id}:${type}`);
    try {
      await toggleCommentReaction(item.id, nextReaction);
    } catch {
      setErrorMsg('No se pudo registrar tu reacción. Intenta de nuevo.');
    } finally {
      setReactingKey(null);
    }
  };

  const handleDelete = async (commentId: string) => {
    setErrorMsg(null);
    setDeletingId(commentId);
    try {
      await deleteWallComment(commentId);
    } catch {
      setErrorMsg('No se pudo eliminar el mensaje.');
    } finally {
      setDeletingId(null);
    }
  };

  const isAdmin = Boolean(user && isAdminEmail(user.email));
  const canWriteInForum = Boolean(
    user && user.emailVerified && (user.authProvider === 'password' || isAdmin),
  );

  const renderReactionBar = (item: WallComment) => {
    const counts: Record<ReactionType, number> = { love: 0, dislike: 0, sad: 0 };
    for (const val of Object.values(item.reactions)) {
      if (val === 'love' || val === 'dislike' || val === 'sad') {
        counts[val] += 1;
      }
    }
    const myReaction = user?.id ? item.reactions[user.id] : undefined;

    return (
      <div className="flex flex-wrap items-center gap-2">
        {REACTION_OPTIONS.map((opt) => {
          const isActive = myReaction === opt.id;
          const busy = reactingKey === `${item.id}:${opt.id}`;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={!canWriteInForum || busy}
              onClick={() => void handleReaction(item, opt.id)}
              aria-pressed={isActive}
              title={
                !canWriteInForum
                  ? 'Solo cuentas registradas y verificadas por correo pueden reaccionar'
                  : opt.label
              }
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                isActive
                  ? opt.activeClass
                  : 'bg-[#F8FBFF] border-tiffanyStone/70 text-breonneBlue hover:border-spaceAngel hover:text-spaceAngel'
              }`}
            >
              <ReactionIcon type={opt.id} />
              <span>{opt.label}</span>
              <span className="tabular-nums font-bold">{counts[opt.id]}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <section
      id="comentarios"
      className="pagina-animada pt-24 pb-16 px-4 md:px-8 relative z-10 overflow-hidden"
      aria-labelledby="comentarios-heading"
    >
      <div className="max-w-4xl mx-auto relative">
        <header className="text-center max-w-2xl mx-auto mb-10">
          <h2
            id="comentarios-heading"
            className="text-3xl sm:text-4xl text-spaceAngel mb-2"
            style={{ fontFamily: 'var(--font-swash)', textWrap: 'balance' }}
          >
            Foro
          </h2>
          <p className="text-sm sm:text-base text-breonneBlue leading-relaxed">
            Comparte mensajes, responde a tus vecinos o compañeros y reacciona con{' '}
            <em>Me encanta</em>, <em>Me desagrada</em> o <em>Me entristece</em>.
          </p>
        </header>

        {/* Formulario principal del foro o aviso para cuentas solo con Google */}
        {canWriteInForum ? (
          <div className="bg-[#DCEAF7] rounded-2xl border border-tiffanyStone/80 shadow-md p-5 sm:p-7 mb-7">
            <form onSubmit={handleCreatePost} className="space-y-4">
              {user && (
                <div className="flex items-center gap-3">
                  <AvatarBadge
                    avatarId={user.avatarId}
                    customPhoto={user.customPhoto}
                    name={user.name}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-spaceAngel truncate">{user.name}</p>
                    <p className="text-xs text-breonneBlue truncate">{user.role}</p>
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="forum-new-message" className="sr-only">
                  Escribe tu mensaje para el foro
                </label>
                <textarea
                  id="forum-new-message"
                  rows={3}
                  maxLength={500}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Inicia una conversación, deja un saludo o comparte tu opinión sobre el proyecto..."
                  className="input-estilo resize-y min-h-[96px] text-sm"
                  disabled={!user || submitting}
                />
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-breonneBlue">
                  <span>Visible para todas las personas verificadas del portal</span>
                  <span className="tabular-nums font-medium">{message.length} / 500</span>
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-red-700 bg-white/90 border border-red-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!user || submitting || message.trim().length === 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-spaceAngel hover:bg-breonneBlue disabled:opacity-50 disabled:pointer-events-none text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Publicando...' : 'Publicar mensaje'}</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-white/95 rounded-2xl border border-tiffanyStone/80 shadow-sm p-5 sm:p-6 mb-7 flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#DCEAF7] border border-tiffanyStone/70 flex items-center justify-center text-spaceAngel shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-spaceAngel">
                Solo lectura en el Foro
              </h3>
              <p className="text-xs sm:text-sm text-breonneBlue leading-relaxed">
                Ingresaste con acceso rápido de Google sin completar el registro y verificación por
                correo electrónico. Puedes leer las conversaciones del foro, pero para escribir,
                responder o reaccionar debes cerrar sesión en <strong>Salir</strong> y registrarte
                con tu correo y clave personal verificada.
              </p>
            </div>
          </div>
        )}

        {/* Hilos de conversación con marca de agua exclusiva del foro */}
        <div className="relative space-y-4">
          <div className="w-full pointer-events-none flex justify-center py-2 z-0">
            <ForumBrainCharacter />
          </div>
          <div className="relative z-10 flex items-center justify-between gap-2 px-1">
            <h3 className="text-sm sm:text-base font-bold text-spaceAngel inline-flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-breonneBlue" />
              <span>Temas y conversaciones</span>
            </h3>
            <span className="text-xs font-semibold text-breonneBlue tabular-nums">
              {rootPosts.length} {rootPosts.length === 1 ? 'tema' : 'temas'} · {comments.length}{' '}
              {comments.length === 1 ? 'participación' : 'participaciones'}
            </span>
          </div>

          {loading ? (
            <div className="relative z-10 bg-white/90 rounded-2xl border border-tiffanyStone/75 p-8 text-center text-sm text-breonneBlue">
              Cargando foro...
            </div>
          ) : rootPosts.length === 0 ? (
            <div className="relative z-10 bg-white/90 rounded-2xl border border-tiffanyStone/75 p-8 text-center">
              <p className="text-sm font-semibold text-spaceAngel mb-1">
                Aún no hay mensajes en el foro
              </p>
              <p className="text-xs sm:text-sm text-breonneBlue">
                Publica el primer mensaje para abrir la conversación comunitaria.
              </p>
            </div>
          ) : (
            <div className="relative z-10 space-y-4">
              {rootPosts.map((post) => {
                const replies = repliesByParent[post.id] || [];
                const canDeletePost = Boolean(
                  user && (post.authorUid === user.id || isAdmin),
                );
                const isReplyingHere = replyingToId === post.id;

                return (
                  <article
                    key={post.id}
                    className="bg-white/95 rounded-2xl border border-tiffanyStone/80 shadow-xs p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <AvatarBadge
                          avatarId={post.avatarId}
                          name={post.authorName}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-spaceAngel truncate">
                            {post.authorName}
                          </p>
                          <p className="text-xs text-breonneBlue truncate">
                            {post.authorRole}
                            {post.createdAtMs ? ` · ${formatCommentDate(post.createdAtMs)}` : ''}
                          </p>
                        </div>
                      </div>

                      {canDeletePost && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(post.id)}
                          disabled={deletingId === post.id}
                          aria-label="Eliminar mensaje"
                          title="Eliminar mensaje"
                          className="p-2 rounded-lg text-breonneBlue hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <p className="text-sm sm:text-base text-spaceAngel/95 leading-relaxed whitespace-pre-wrap break-words">
                      {post.message}
                    </p>

                    {/* Barra de reacciones y botón Responder */}
                    <div className="pt-3 border-t border-yorkPlum/60 flex flex-wrap items-center justify-between gap-3">
                      {renderReactionBar(post)}

                      {canWriteInForum && (
                        <button
                          type="button"
                          onClick={() => {
                            if (isReplyingHere) {
                              setReplyingToId(null);
                              setReplyText('');
                            } else {
                              setReplyingToId(post.id);
                              setReplyText('');
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCEAF7]/70 hover:bg-[#DCEAF7] text-spaceAngel text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <CornerDownRight className="w-3.5 h-3.5" />
                          <span>
                            {isReplyingHere
                              ? 'Cerrar respuesta'
                              : `Responder (${replies.length})`}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Caja para responder a este mensaje */}
                    {canWriteInForum && isReplyingHere && (
                      <form
                        onSubmit={(e) => void handleCreateReply(e, post.id)}
                        className="rounded-xl bg-[#F8FBFF] border border-tiffanyStone/70 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor={`reply-${post.id}`}
                            className="text-xs font-bold text-spaceAngel"
                          >
                            Respondiendo a {post.authorName}
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingToId(null);
                              setReplyText('');
                            }}
                            aria-label="Cancelar respuesta"
                            className="text-breonneBlue hover:text-spaceAngel p-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <textarea
                          id={`reply-${post.id}`}
                          rows={2}
                          maxLength={500}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Escribe tu respuesta..."
                          className="input-estilo text-xs sm:text-sm min-h-[72px]"
                          disabled={replySubmitting}
                        />
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] text-breonneBlue tabular-nums">
                            {replyText.length} / 500
                          </span>
                          <button
                            type="submit"
                            disabled={replySubmitting || replyText.trim().length === 0}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-spaceAngel hover:bg-breonneBlue disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>{replySubmitting ? 'Enviando...' : 'Enviar respuesta'}</span>
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Lista de respuestas debajo del mensaje */}
                    {replies.length > 0 && (
                      <div className="pl-3 sm:pl-6 pt-2 space-y-3 border-t border-yorkPlum/50">
                        {replies.map((reply) => {
                          const canDeleteReply = Boolean(
                            user && (reply.authorUid === user.id || isAdmin),
                          );
                          return (
                            <div
                              key={reply.id}
                              className="rounded-xl bg-[#F8FBFF] border border-tiffanyStone/65 p-4 space-y-2.5"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <AvatarBadge
                                    avatarId={reply.avatarId}
                                    name={reply.authorName}
                                    size="sm"
                                  />
                                  <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-bold text-spaceAngel truncate">
                                      {reply.authorName}
                                    </p>
                                    <p className="text-[11px] text-breonneBlue truncate">
                                      {reply.authorRole}
                                      {reply.createdAtMs
                                        ? ` · ${formatCommentDate(reply.createdAtMs)}`
                                        : ''}
                                    </p>
                                  </div>
                                </div>

                                {canDeleteReply && (
                                  <button
                                    type="button"
                                    onClick={() => void handleDelete(reply.id)}
                                    disabled={deletingId === reply.id}
                                    aria-label="Eliminar respuesta"
                                    title="Eliminar respuesta"
                                    className="p-1.5 rounded-lg text-breonneBlue hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer shrink-0 disabled:opacity-40"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>

                              <p className="text-xs sm:text-sm text-spaceAngel/95 leading-relaxed whitespace-pre-wrap break-words">
                                {reply.message}
                              </p>

                              <div className="pt-1">{renderReactionBar(reply)}</div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <PageNavFooter
          prevLabel="Anterior"
          onPrev={onBack}
          nextLabel="Volver al inicio"
          onNext={onGoHome}
        />
      </div>
    </section>
  );
}
