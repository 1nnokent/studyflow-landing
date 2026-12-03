import { Link, NavLink } from 'react-router-dom';

import { useAppSelector } from '@/app/hooks';
import { selectTasks } from '@/features/tasks/taskSelectors';
import { Icon, type IconName } from '@/shared/ui/Icon';
import { Logo } from '@/shared/ui/Logo';

const navigation: {
  to: string;
  label: string;
  icon: IconName;
}[] = [
  { to: '/', label: 'Обзор', icon: 'grid' },
  { to: '/tasks', label: 'Все задачи', icon: 'list' },
  { to: '/subjects', label: 'Предметы', icon: 'book' },
  { to: '/about', label: 'О приложении', icon: 'info' },
];

interface SidebarProps {
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const tasks = useAppSelector(selectTasks);
  const activeTaskCount = tasks.filter((task) => task.status !== 'done').length;

  return (
    <>
      <Link to="/" onClick={onNavigate} aria-label="StudyFlow — обзор">
        <Logo />
      </Link>
      <p className="sidebar-caption">МОЁ ПРОСТРАНСТВО</p>
      <nav aria-label="Разделы приложения">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            onClick={onNavigate}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon name={item.icon} />
            <span>{item.label}</span>
            {item.to === '/tasks' && activeTaskCount > 0 && (
              <span className="nav-count">{activeTaskCount}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="local-data-note">
          <Icon name="shield" />
          <div>
            <strong>На этом устройстве</strong>
            <span>Твой план сохраняется здесь</span>
          </div>
        </div>
        <a
          className="landing-link"
          href="https://1nnokent.github.io/studyflow-landing/"
          target="_blank"
          rel="noreferrer"
        >
          Открыть лендинг
          <Icon name="external" />
        </a>
      </div>
    </>
  );
}
