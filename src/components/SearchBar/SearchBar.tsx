import React from 'react';
import { Search, Filter, X } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import './SearchBar.css';

interface SearchBarProps {
    searchTerm: string;
    onSearchChange: (value: string) => void;
    showGrounded: boolean;
    onToggleGrounded: (value: boolean) => void;
    showAirborne: boolean;
    onToggleAirborne: (value: boolean) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
    searchTerm,
    onSearchChange,
    showGrounded,
    onToggleGrounded,
    showAirborne,
    onToggleAirborne
}) => {
    const { t } = useLanguage();

    return (
        <div className="search-bar-container">
            <div className="search-input-wrapper">
                <Search size={18} className="search-icon" />
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="search-input"
                />
                {searchTerm && (
                    <button
                        className="clear-search-btn"
                        onClick={() => onSearchChange('')}
                    >
                        <X size={14} />
                    </button>
                )}
            </div>

            <div className="filters-wrapper">
                <div className="filter-label">
                    <Filter size={14} />
                    <span>{t('filters')}</span>
                </div>
                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        checked={showAirborne}
                        onChange={(e) => onToggleAirborne(e.target.checked)}
                    />
                    {t('showAirborne')}
                </label>
                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        checked={showGrounded}
                        onChange={(e) => onToggleGrounded(e.target.checked)}
                    />
                    {t('showGrounded')}
                </label>
            </div>
        </div>
    );
};
