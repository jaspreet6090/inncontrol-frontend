import { create } from "zustand";

const defaultContent = `<h1>Residential Lease Agreement</h1>

    <p>This Residential Lease Agreement ("Agreement") is entered into on the 21st day of June, 2025, by and between the Lessor, <strong>ABC Property Holdings Ltd.</strong>, having its registered address at 123 Main Street, Springfield, and the Lessee, <strong>Johnathan Doe</strong>, residing at 45 Elm Street, Springfield.</p>

    <h2>1. Property</h2>
    <p>The Lessor hereby leases to the Lessee the residential property located at 789 Maple Avenue, Springfield (the "Premises").</p>

    <h2>2. Term</h2>
    <p>The term of this lease shall be for a period of 12 months commencing on July 1, 2025, and ending on June 30, 2026, unless terminated earlier in accordance with this Agreement.</p>

    <h2>3. Rent</h2>
    <p>The monthly rent shall be $1,800.00, payable in advance on the 1st day of each calendar month. Payments shall be made via direct bank transfer to the Lessor’s designated account.</p>

    <h2>4. Security Deposit</h2>
    <p>The Lessee agrees to pay a security deposit of $1,800.00 prior to occupancy. The deposit shall be held by the Lessor as security against any damages or unpaid obligations.</p>

    <h2>5. Utilities and Services</h2>
    <ul>
      <li>The Lessee shall be responsible for electricity, water, internet, and gas bills.</li>
      <li>The Lessor shall cover property taxes, structural repairs, and HOA fees (if applicable).</li>
    </ul>

    <h2>6. Use of Premises</h2>
    <p>The Premises shall be used exclusively for residential purposes. Commercial use or subletting without written consent is strictly prohibited.</p>

    <h2>7. Maintenance and Repairs</h2>
    <ul>
      <li>Lessee shall maintain the Premises in a clean and habitable condition.</li>
      <li>Minor repairs under $100 are the responsibility of the Lessee.</li>
      <li>Structural or major repairs shall be handled by the Lessor.</li>
    </ul>

    <h2>8. Entry and Inspection</h2>
    <p>The Lessor or its agents may enter the Premises with 24-hour notice for inspection, repairs, or in case of emergencies.</p>

    <h2>9. Alterations</h2>
    <p>The Lessee shall not make alterations, improvements, or additions to the Premises without the prior written consent of the Lessor.</p>

    <h2>10. Insurance</h2>
    <p>The Lessee is encouraged to maintain renters’ insurance to cover personal belongings and liability. The Lessor shall maintain insurance covering the building structure.</p>

    <h2>11. Termination</h2>
    <ul>
      <li>Either party may terminate this Agreement upon 60 days written notice.</li>
      <li>Early termination by the Lessee shall incur a penalty of one month’s rent unless otherwise waived by the Lessor.</li>
    </ul>

    <h2>12. Governing Law</h2>
    <p>This Agreement shall be governed by and construed in accordance with the laws of the State of Illinois.</p>

    <h2>13. Entire Agreement</h2>
    <p>This document constitutes the entire agreement between the parties and supersedes any prior understandings, whether oral or written.</p>

    <h2>14. Signatures</h2>
    <p>IN WITNESS WHEREOF, the parties have executed this Agreement as of the day and year first above written.</p>

    <h3>Lessor:</h3>
    <p>Name: _______________________</p>
    <p>Signature: ___________________</p>
    <p>Date: _______________________</p>

    <h3>Lessee:</h3>
    <p>Name: _______________________</p>
    <p>Signature: ___________________</p>
    <p>Date: _______________________</p>

    <h2>Annexure A: Inventory List</h2>
    <ul>
      <li>1x Refrigerator</li>
      <li>1x Gas Stove</li>
      <li>2x Ceiling Fans</li>
      <li>3x Light Fixtures</li>
      <li>1x Water Heater</li>
    </ul>

    <h2>Annexure B: Rules and Regulations</h2>
    <ul>
      <li>No smoking within the premises.</li>
      <li>No pets allowed without prior written approval.</li>
      <li>Quiet hours are from 10:00 PM to 7:00 AM.</li>
    </ul>

    <h2>Annexure C: Emergency Contacts</h2>
    <ul>
      <li>Fire Department: 911</li>
      <li>Property Manager: (123) 456-7890</li>
      <li>Nearest Hospital: Springfield General Hospital, 456 Pine Street</li>
    </ul> `;

interface EditorState {
  content: string;
  setContent: (content: string) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  content: defaultContent,
  setContent: (content) => set({ content }),
}));
