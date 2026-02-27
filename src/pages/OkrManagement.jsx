import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { useCollection, where, orderBy } from '../hooks/useFirestore';
import { AnnualOkrCard, QuarterlyOkrRow, MonthlyTargetRow, WeeklyGoalRow } from '../components/okrs/OkrComponents';
import { PageHeader, LoadingSpinner, EmptyState, ProgressBar } from '../components/common/DataStates';
import Modal from '../components/common/Modal';
import RoleGate from '../components/common/RoleGate';
import { createAnnualOkr, createQuarterlyOkr, createMonthlyTarget, createWeeklyGoal } from '../services/okrService';
import { Target, Plus } from 'lucide-react';
import { QUARTERS } from '../utils/constants';

export default function OkrManagement() {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [selectedAnnual, setSelectedAnnual] = useState(null);
  const [selectedQuarterly, setSelectedQuarterly] = useState(null);
  const [selectedMonthly, setSelectedMonthly] = useState(null);
  const [modal, setModal] = useState(null); // 'annual' | 'quarterly' | 'monthly' | 'weekly'
  const [formData, setFormData] = useState({});

  const currentYear = new Date().getFullYear();

  const { data: annualOkrs, loading } = useCollection(
    'annual_okrs',
    [where('isActive', '==', true), where('year', '==', currentYear)],
    [currentYear]
  );

  const { data: departments } = useCollection(
    'departments',
    [where('isActive', '==', true)],
    []
  );

  const quarterlyConstraints = selectedAnnual
    ? [where('isActive', '==', true), where('linkedAnnualOkrId', '==', selectedAnnual.id)]
    : [where('isActive', '==', true), where('year', '==', currentYear)];

  const { data: quarterlyOkrs } = useCollection('quarterly_okrs', quarterlyConstraints, [selectedAnnual?.id, currentYear]);

  const { data: monthlyTargets } = useCollection(
    'monthly_targets',
    selectedQuarterly ? [where('isActive', '==', true), where('quarterId', '==', selectedQuarterly.id)] : [where('isActive', '==', true)],
    [selectedQuarterly?.id]
  );

  const { data: weeklyGoals } = useCollection(
    'weekly_goals',
    selectedMonthly ? [where('isActive', '==', true), where('monthId', '==', selectedMonthly.id)] : [where('isActive', '==', true)],
    [selectedMonthly?.id]
  );

  const handleCreate = async () => {
    try {
      if (modal === 'annual') {
        await createAnnualOkr({ ...formData, year: currentYear }, user.uid);
      } else if (modal === 'quarterly') {
        await createQuarterlyOkr({
          ...formData,
          year: currentYear,
          linkedAnnualOkrId: selectedAnnual?.id || formData.linkedAnnualOkrId,
        }, user.uid);
      } else if (modal === 'monthly') {
        await createMonthlyTarget({
          ...formData,
          quarterId: selectedQuarterly?.id || formData.quarterId,
          departmentId: user.departmentId,
        }, user.uid);
      } else if (modal === 'weekly') {
        await createWeeklyGoal({
          ...formData,
          monthId: selectedMonthly?.id || formData.monthId,
          departmentId: user.departmentId,
        }, user.uid);
      }
      setModal(null);
      setFormData({});
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader
        title="OKR Management"
        description={`FY ${currentYear} Objectives & Key Results`}
        actions={
          <RoleGate permission="annual_okr.create">
            <button onClick={() => setModal('annual')} className="btn-primary">
              <Plus size={16} /> Annual OKR
            </button>
          </RoleGate>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Annual OKRs */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-ink-700">Annual OKRs</h3>
          </div>
          <div className="space-y-3">
            {annualOkrs.map((okr) => (
              <div
                key={okr.id}
                onClick={() => { setSelectedAnnual(okr); setSelectedQuarterly(null); setSelectedMonthly(null); }}
                className={`card p-4 cursor-pointer transition-all ${selectedAnnual?.id === okr.id ? 'ring-2 ring-brand-500' : 'hover:shadow-card-hover'}`}
              >
                <div className="text-sm font-medium text-ink-800 mb-2">{okr.title}</div>
                <ProgressBar value={okr.progressScore} size="sm" />
              </div>
            ))}
            {annualOkrs.length === 0 && (
              <EmptyState icon={Target} title="No Annual OKRs" description="Create the first objective" />
            )}
          </div>
        </div>

        {/* Quarterly OKRs */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-ink-700">Quarterly OKRs</h3>
            <RoleGate permission="quarterly_okr.create">
              {selectedAnnual && (
                <button onClick={() => setModal('quarterly')} className="btn-ghost text-2xs">
                  <Plus size={14} /> Add
                </button>
              )}
            </RoleGate>
          </div>
          <div className="card divide-y divide-surface-100">
            {quarterlyOkrs.map((okr) => (
              <QuarterlyOkrRow
                key={okr.id}
                okr={okr}
                onClick={() => { setSelectedQuarterly(okr); setSelectedMonthly(null); }}
              />
            ))}
            {quarterlyOkrs.length === 0 && (
              <div className="p-6 text-center text-sm text-ink-400">
                {selectedAnnual ? 'No quarterly OKRs linked' : 'Select an annual OKR'}
              </div>
            )}
          </div>
        </div>

        {/* Monthly Targets */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-ink-700">Monthly Targets</h3>
            <RoleGate permission="monthly_target.create">
              {selectedQuarterly && (
                <button onClick={() => setModal('monthly')} className="btn-ghost text-2xs">
                  <Plus size={14} /> Add
                </button>
              )}
            </RoleGate>
          </div>
          <div className="card divide-y divide-surface-100">
            {monthlyTargets.map((t) => (
              <MonthlyTargetRow key={t.id} target={t} onClick={() => setSelectedMonthly(t)} />
            ))}
            {monthlyTargets.length === 0 && (
              <div className="p-6 text-center text-sm text-ink-400">
                {selectedQuarterly ? 'No monthly targets' : 'Select a quarterly OKR'}
              </div>
            )}
          </div>
        </div>

        {/* Weekly Goals */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-ink-700">Weekly Goals</h3>
            <RoleGate permission="weekly_goal.create">
              {selectedMonthly && (
                <button onClick={() => setModal('weekly')} className="btn-ghost text-2xs">
                  <Plus size={14} /> Add
                </button>
              )}
            </RoleGate>
          </div>
          <div className="card divide-y divide-surface-100">
            {weeklyGoals.map((g) => (
              <WeeklyGoalRow key={g.id} goal={g} />
            ))}
            {weeklyGoals.length === 0 && (
              <div className="p-6 text-center text-sm text-ink-400">
                {selectedMonthly ? 'No weekly goals' : 'Select a monthly target'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Creation Modals */}
      <Modal open={modal === 'annual'} onClose={() => setModal(null)} title="Create Annual OKR">
        <div className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input-field" value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="e.g. Achieve 95% project delivery rate" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input-field" rows={3} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <button onClick={handleCreate} className="btn-primary w-full" disabled={!formData.title}>Create Annual OKR</button>
        </div>
      </Modal>

      <Modal open={modal === 'quarterly'} onClose={() => setModal(null)} title="Create Quarterly OKR">
        <div className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input className="input-field" value={formData.title || ''} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          </div>
          <div>
            <label className="label">Quarter</label>
            <select className="input-field" value={formData.quarter || ''} onChange={(e) => setFormData({ ...formData, quarter: parseInt(e.target.value) })}>
              <option value="">Select quarter</option>
              {QUARTERS.map((q) => <option key={q.value} value={q.value}>{q.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Department</label>
            <select className="input-field" value={formData.departmentId || ''} onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}>
              <option value="">Select department</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Weight (0–1)</label>
            <input className="input-field" type="number" step="0.05" min="0" max="1" value={formData.weight || 0.25} onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input-field" rows={2} value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <button onClick={handleCreate} className="btn-primary w-full" disabled={!formData.title || !formData.quarter}>Create Quarterly OKR</button>
        </div>
      </Modal>

      <Modal open={modal === 'monthly'} onClose={() => setModal(null)} title="Create Monthly Target">
        <div className="space-y-4">
          <div>
            <label className="label">Target Metric</label>
            <input className="input-field" value={formData.targetMetric || ''} onChange={(e) => setFormData({ ...formData, targetMetric: e.target.value })} placeholder="e.g. Survey deliverables completed" />
          </div>
          <div>
            <label className="label">Month (1–12)</label>
            <input className="input-field" type="number" min="1" max="12" value={formData.month || ''} onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })} />
          </div>
          <div>
            <label className="label">Expected Value</label>
            <input className="input-field" type="number" value={formData.expectedValue || ''} onChange={(e) => setFormData({ ...formData, expectedValue: parseFloat(e.target.value) })} />
          </div>
          <button onClick={handleCreate} className="btn-primary w-full" disabled={!formData.targetMetric}>Create Monthly Target</button>
        </div>
      </Modal>

      <Modal open={modal === 'weekly'} onClose={() => setModal(null)} title="Create Weekly Goal">
        <div className="space-y-4">
          <div>
            <label className="label">Summary</label>
            <input className="input-field" value={formData.summary || ''} onChange={(e) => setFormData({ ...formData, summary: e.target.value })} placeholder="e.g. Complete site survey for Lekki Phase 2" />
          </div>
          <div>
            <label className="label">Week Number</label>
            <input className="input-field" type="number" min="1" max="5" value={formData.weekNumber || ''} onChange={(e) => setFormData({ ...formData, weekNumber: parseInt(e.target.value) })} />
          </div>
          <button onClick={handleCreate} className="btn-primary w-full" disabled={!formData.summary}>Create Weekly Goal</button>
        </div>
      </Modal>
    </div>
  );
}
