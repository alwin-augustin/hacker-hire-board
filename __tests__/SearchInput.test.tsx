import { act, fireEvent, render, screen } from '@testing-library/react';
import { SearchInput } from '../src/components/SearchInput';

// Mock timer for debounce testing
jest.useFakeTimers();

describe('SearchInput', () => {
    test('renders with placeholder text', () => {
        const onQueryChange = jest.fn();
        render(<SearchInput onQueryChange={onQueryChange} placeholder="Test placeholder" />);

        expect(screen.getByPlaceholderText('Test placeholder')).toBeInTheDocument();
        expect(screen.getByRole('searchbox')).toBeInTheDocument();
    });

    test('calls onQueryChange after debounce period', () => {
        const onQueryChange = jest.fn();

        // Render component
        render(<SearchInput onQueryChange={onQueryChange} debounceMs={200} />);

        // Clear the initial call (empty string)
        onQueryChange.mockClear();

        // Type in input
        const input = screen.getByRole('searchbox');
        fireEvent.change(input, { target: { value: 'test query' } });

        // Verify it hasn't been called yet
        expect(onQueryChange).not.toHaveBeenCalledWith('test query');

        // Fast-forward timers
        act(() => {
            jest.advanceTimersByTime(200);
        });

        // Now it should have been called with the new value
        expect(onQueryChange).toHaveBeenCalledWith('test query');
    });

    test('only calls onQueryChange once for rapid typing', () => {
        const onQueryChange = jest.fn();

        // Render component
        render(<SearchInput onQueryChange={onQueryChange} debounceMs={200} />);

        // Clear the initial call (empty string)
        onQueryChange.mockClear();

        const input = screen.getByRole('searchbox');

        // Type "test" in rapid succession
        fireEvent.change(input, { target: { value: 't' } });
        act(() => { jest.advanceTimersByTime(50); });

        fireEvent.change(input, { target: { value: 'te' } });
        act(() => { jest.advanceTimersByTime(50); });

        fireEvent.change(input, { target: { value: 'tes' } });
        act(() => { jest.advanceTimersByTime(50); });

        fireEvent.change(input, { target: { value: 'test' } });

        // Verify intermediate values haven't triggered the callback
        expect(onQueryChange).not.toHaveBeenCalledWith('test');

        // Fast-forward remaining time
        act(() => { jest.advanceTimersByTime(200); });

        // Should be called with the final value
        expect(onQueryChange).toHaveBeenCalledWith('test');
    });

    test('initializes with initial value if provided', () => {
        const onQueryChange = jest.fn();
        render(<SearchInput onQueryChange={onQueryChange} initialValue="initial value" />);

        const input = screen.getByRole('searchbox') as HTMLInputElement;
        expect(input.value).toBe('initial value');

        // Fast-forward timers to trigger initial onQueryChange
        act(() => {
            jest.advanceTimersByTime(200);
        });

        expect(onQueryChange).toHaveBeenCalledWith('initial value');
    });
});
