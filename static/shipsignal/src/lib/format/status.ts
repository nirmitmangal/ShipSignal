export interface StatusStyle {
  label: string;
  bg: string;
  text: string;
  border: string;
}

export function getJiraStatusStyle(status?: string | null): StatusStyle {
  const normalized = (status ?? 'Unknown').trim().toLowerCase();

  if (normalized.includes('block')) {
    return {
      label: status ?? 'Blocked',
      bg: '#FFECEB',
      text: '#C9372C',
      border: '#FFD5D2',
    };
  }
  if (normalized.includes('review')) {
    return {
      label: status ?? 'In Review',
      bg: '#FFF7D6',
      text: '#9E3E00',
      border: '#F5CD47',
    };
  }
  if (normalized.includes('progress')) {
    return {
      label: status ?? 'In Progress',
      bg: '#E9F2FF',
      text: '#0055CC',
      border: '#CCE0FF',
    };
  }
  if (normalized === 'done' || normalized === 'merged' || normalized === 'closed') {
    return {
      label: status ?? 'Done',
      bg: '#DCFFF1',
      text: '#166B48',
      border: '#BAF3DB',
    };
  }
  return {
    label: status ?? 'Unspecified',
    bg: '#F1F2F4',
    text: '#44546F',
    border: '#DFE1E6',
  };
}

export function getPriorityStyle(priority?: string | null): {
  label: string;
  text: string;
  bg: string;
  border: string;
} {
  const normalized = (priority ?? 'Unspecified').trim().toLowerCase();
  if (normalized === 'high' || normalized === 'highest' || normalized === 'critical') {
    return {
      label: priority ?? 'High',
      text: '#C9372C',
      bg: '#FFECEB',
      border: '#FFD5D2',
    };
  }
  if (normalized === 'medium') {
    return {
      label: priority ?? 'Medium',
      text: '#9E3E00',
      bg: '#FFF7D6',
      border: '#F5CD47',
    };
  }
  return {
    label: priority ?? 'Unspecified',
    text: '#44546F',
    bg: '#F1F2F4',
    border: '#DFE1E6',
  };
}
