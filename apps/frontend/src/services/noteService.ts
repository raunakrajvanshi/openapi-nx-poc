import { ServiceLoader } from '@org/openapi-client';
import type { NotesServiceTypes } from '@org/openapi-client';

export type Note = NotesServiceTypes.Note;

/**
 * Fetch all notes for the current user, with optional filters.
 * Return type Note[] is auto-generated from apps/notes-service/openapi.yaml.
 */
export async function fetchNotes(filters?: { pinned?: boolean; tag?: string }): Promise<Note[]> {
  const notes = await ServiceLoader.notesService;
  const result = await notes.listNotes({ query: filters });
  if (result.error) throw new Error((result.error as NotesServiceTypes.ErrorResponse).message);
  return result.data!;
}

/**
 * Create a new note.
 * Payload shape comes from NotesServiceTypes.CreateNoteRequest — spec-enforced.
 */
export async function addNote(
  title: string,
  content: string,
  isPinned: boolean,
  tags: string[],
): Promise<Note> {
  const notes = await ServiceLoader.notesService;
  const result = await notes.createNote({ body: { title, content, isPinned, tags } });
  if (result.error) throw new Error((result.error as NotesServiceTypes.ErrorResponse).message);
  return result.data!;
}

/**
 * Update an existing note.
 * UpdateNoteRequest allows partial updates — all fields are optional per spec.
 */
export async function editNote(
  id: string,
  title: string,
  content: string,
  isPinned: boolean,
  tags: string[],
): Promise<Note> {
  const notes = await ServiceLoader.notesService;
  const result = await notes.updateNote({ path: { id }, body: { title, content, isPinned, tags } });
  if (result.error) throw new Error((result.error as NotesServiceTypes.ErrorResponse).message);
  return result.data!;
}

/**
 * Delete a note by ID.
 */
export async function removeNote(id: string): Promise<void> {
  const notes = await ServiceLoader.notesService;
  const result = await notes.deleteNote({ path: { id } });
  if (result.error) throw new Error((result.error as NotesServiceTypes.ErrorResponse).message);
}
