import { useQuery } from '@tanstack/react-query';
import { financesApi } from '../api/finances';
import { FinancialOverviewParams } from '../types/api.types';

export const useFinancialOverview = (params?: FinancialOverviewParams) => {
  return useQuery({
    queryKey: ['finances', 'overview', params],
    queryFn: () => financesApi.getOverview(params),
  });
};
