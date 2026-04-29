/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { householdService } from '../services/householdService';
import { Household } from '../types';

export function useHouseholds() {
  const [households, setHouseholds] = useState<Household[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = householdService.subscribeAll((data) => {
      setHouseholds(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return { households, loading };
}
