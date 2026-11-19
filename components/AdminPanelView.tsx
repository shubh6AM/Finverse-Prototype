'use client';

import React, { useState } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { Shield, Plus, Upload, Trash2 } from 'lucide-react';
import { db, OperationType, handleFirestoreError } from '@/lib/firebase';
import { useFinverse } from './FinverseProvider';
import { DifficultyLevel } from '@/lib/types';

export default function AdminPanelView() {
  const { user, isAdmin, adminCurriculumItems, announcements, showToast } = useFinverse();

  const [itemType, setItemType] = useState<'course' | 'lesson' | 'question'>('lesson');
  const [title, setTitle] = useState('');
  const [educationLevel, setEducationLevel] = useState('Professional Qualifications');
  const [qualification, setQualification] = useState('CFA Level I');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate');
  const [sourceVersion, setSourceVersion] = useState('FINVERSE Syllabus v3.0');
  const [status, setStatus] = useState<'draft' | 'review' | 'published' | 'archived'>('published');
  const [contentSummary, setContentSummary] = useState('');

  // Announcements
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annPriority, setAnnPriority] = useState<'info' | 'important'>('info');

  // CSV Bulk Question Import
  const [csvText, setCsvText] = useState(
    'Fixed Income Bond Pricing,CFA Level I,Intermediate,Calculate PV of 8% coupon bond when YTM is 9%\nEBITDA Margin Interpretation,MBA Finance,Advanced,Why EV/EBITDA is preferred for capital-intensive firms'
  );

  if (!user || !isAdmin) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
        <Shield className="w-8 h-8 text-red-700 mx-auto mb-2" />
        <h2 className="text-lg font-bold">Administrator Access Required</h2>
        <p className="text-xs text-slate-500 mt-1">
          Only authorized FINVERSE administrators can modify curriculum states, announcements, and syllabus configurations.
        </p>
      </div>
    );
  }

  const createCurriculumItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !contentSummary.trim()) {
      showToast('Provide title and content summary');
      return;
    }
    try {
      await addDoc(collection(db, 'curriculum_items'), {
        itemType,
        title: title.trim().slice(0, 200),
        parentId: 'root-curriculum',
        status,
        educationLevel,
        qualification,
        difficulty,
        sourceVersion,
        contentSummary: contentSummary.trim().slice(0, 8000),
        authorId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setContentSummary('');
      showToast('Curriculum item saved to Firestore');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'curriculum_items');
    }
  };

  const changeItemStatus = async (id: string, nextStatus: 'draft' | 'review' | 'published' | 'archived') => {
    try {
      await updateDoc(doc(db, 'curriculum_items', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      showToast(`Status updated to ${nextStatus}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `curriculum_items/${id}`);
    }
  };

  const removeItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'curriculum_items', id));
      showToast('Curriculum item deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `curriculum_items/${id}`);
    }
  };

  const handleBulkCsvImport = async () => {
    const rows = csvText
      .split('\n')
      .map((line) => line.split(',').map((cell) => cell.trim()))
      .filter((cells) => cells.length >= 4 && cells[0]);

    if (rows.length === 0) {
      showToast('Enter valid CSV lines: Title, Qualification, Difficulty, Summary');
      return;
    }

    for (const cells of rows.slice(0, 20)) {
      const diff = (['Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert'].includes(cells[2])
        ? cells[2]
        : 'Intermediate') as DifficultyLevel;
      await addDoc(collection(db, 'curriculum_items'), {
        itemType: 'question',
        title: cells[0].slice(0, 200),
        parentId: 'bulk-csv-bank',
        status: 'published',
        educationLevel: 'Bulk Imported Bank',
        qualification: cells[1].slice(0, 80),
        difficulty: diff,
        sourceVersion: 'CSV Import v1.0',
        contentSummary: cells.slice(3).join(', ').slice(0, 8000),
        authorId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    showToast(`Imported ${Math.min(20, rows.length)} question items from CSV`);
  };

  const publishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    try {
      await addDoc(collection(db, 'announcements'), {
        title: annTitle.trim().slice(0, 200),
        body: annBody.trim().slice(0, 2000),
        priority: annPriority,
        authorId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setAnnTitle('');
      setAnnBody('');
      showToast('Announcement published to all learners');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'announcements');
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400">Administrator Console</p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">
          Curriculum CMS, Bulk Import &amp; Announcements
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Create, review, publish, and archive courses, lessons, and questions without modifying application code.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Create Curriculum Item */}
        <form onSubmit={createCurriculumItem} className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-xs">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Create Curriculum Content</h2>
          <div className="grid grid-cols-2 gap-3">
            <select value={itemType} onChange={(e) => setItemType(e.target.value as typeof itemType)} className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950">
              <option value="course">Course</option>
              <option value="lesson">Lesson</option>
              <option value="question">Question Bank Item</option>
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950">
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (e.g. Ind AS 116 Lease Accounting)" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950" />
          <div className="grid grid-cols-3 gap-2">
            <input type="text" value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)} placeholder="Education Level" className="px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950" />
            <input type="text" value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="Qualification" className="px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950" />
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)} className="px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950">
              <option>Beginner</option>
              <option>Elementary</option>
              <option>Intermediate</option>
              <option>Advanced</option>
              <option>Expert</option>
            </select>
          </div>
          <input type="text" value={sourceVersion} onChange={(e) => setSourceVersion(e.target.value)} placeholder="Syllabus Source & Version" className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950" />
          <textarea rows={3} value={contentSummary} onChange={(e) => setContentSummary(e.target.value)} placeholder="Lesson summary, learning outcomes, or question prompt..." className="w-full p-3 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950" />
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer">
            <Plus className="w-4 h-4" /> Save Content Item
          </button>
        </form>

        {/* Bulk CSV + Announcements */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-xs">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Bulk CSV Question Import</h2>
            <p className="text-slate-500">Format: Title, Qualification, Difficulty, Question/Content Summary</p>
            <textarea rows={3} value={csvText} onChange={(e) => setCsvText(e.target.value)} className="w-full p-3 font-mono-num border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950" />
            <button type="button" onClick={handleBulkCsvImport} className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-slate-900 dark:bg-blue-700 rounded-lg cursor-pointer">
              <Upload className="w-4 h-4" /> Import CSV Rows
            </button>
          </div>

          <form onSubmit={publishAnnouncement} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3 text-xs">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Publish Platform Announcement ({announcements.length} active)</h2>
            <div className="flex gap-2">
              <input type="text" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} placeholder="Announcement title..." className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950" />
              <select value={annPriority} onChange={(e) => setAnnPriority(e.target.value as 'info' | 'important')} className="px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950">
                <option value="info">Info</option>
                <option value="important">Important</option>
              </select>
            </div>
            <input type="text" value={annBody} onChange={(e) => setAnnBody(e.target.value)} placeholder="Announcement details..." className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-950" />
            <button type="submit" className="px-4 py-2 font-semibold text-white bg-blue-700 rounded-lg cursor-pointer">
              Publish Announcement
            </button>
          </form>
        </div>
      </div>

      {/* CMS Content Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 overflow-x-auto">
        <h2 className="text-base font-semibold mb-3">Managed Curriculum Items ({adminCurriculumItems.length})</h2>
        {adminCurriculumItems.length === 0 ? (
          <p className="text-xs text-slate-500">No custom CMS items created yet.</p>
        ) : (
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500">
              <tr>
                <th className="px-3 py-2">Title</th>
                <th className="px-3 py-2">Type / Qualification</th>
                <th className="px-3 py-2">Workflow State</th>
                <th className="px-3 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {adminCurriculumItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5 font-medium">{item.title}</td>
                  <td className="px-3 py-2.5 text-slate-500">{item.itemType} · {item.qualification}</td>
                  <td className="px-3 py-2.5">
                    <select
                      value={item.status}
                      onChange={(e) => changeItemStatus(item.id, e.target.value as typeof item.status)}
                      className="px-2 py-1 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="draft">draft</option>
                      <option value="review">review</option>
                      <option value="published">published</option>
                      <option value="archived">archived</option>
                    </select>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <button type="button" onClick={() => removeItem(item.id)} className="text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
