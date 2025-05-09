import { fireEvent, render, screen } from '@testing-library/react';
import { RemoteToggle } from '../src/components/RemoteToggle';

// Mock the Switch component
jest.mock('../src/components/ui/switch', () => {
    return {
        Switch: (props: {
            checked: boolean,
            onCheckedChange: (checked: boolean) => void,
            id: string,
            [key: string]: any // Allow rest props
        }) => {
            const { checked, onCheckedChange, id, ...restProps } = props;
            return (
                <button
                    onClick={() => onCheckedChange(!checked)}
                    data-testid="switch-mock"
                    data-checked={checked}
                    id={id}
                    {...restProps}
                >
                    Switch
                </button>
            );
        },
    };
});

describe('RemoteToggle', () => {
    test('renders the toggle with label', () => {
        const onToggle = jest.fn();
        render(<RemoteToggle onToggle={onToggle} />);

        expect(screen.getByText('Remote only')).toBeInTheDocument();
        expect(screen.getByTestId('switch-mock')).toBeInTheDocument();
    });

    test('initializes as unchecked by default', () => {
        const onToggle = jest.fn();
        render(<RemoteToggle onToggle={onToggle} />);

        expect(screen.getByTestId('switch-mock')).toHaveAttribute('data-checked', 'false');

        // Should call onToggle with initial value (false)
        expect(onToggle).toHaveBeenCalledWith(false);
    });

    test('initializes as checked when initialValue is true', () => {
        const onToggle = jest.fn();
        render(<RemoteToggle onToggle={onToggle} initialValue={true} />);

        expect(screen.getByTestId('switch-mock')).toHaveAttribute('data-checked', 'true');

        // Should call onToggle with initial value (true)
        expect(onToggle).toHaveBeenCalledWith(true);
    });

    test('calls onToggle when switch is toggled', () => {
        const onToggle = jest.fn();
        render(<RemoteToggle onToggle={onToggle} />);

        // Clear initial call
        onToggle.mockClear();

        const switchElement = screen.getByTestId('switch-mock');
        fireEvent.click(switchElement);

        // Should call onToggle with new value (true)
        expect(onToggle).toHaveBeenCalledWith(true);

        // Toggle back to false
        fireEvent.click(switchElement);

        // Should call onToggle with new value (false)
        expect(onToggle).toHaveBeenCalledWith(false);
    });

    test('associates label with switch using ID', () => {
        const onToggle = jest.fn();
        render(<RemoteToggle onToggle={onToggle} />);

        const switchElement = screen.getByTestId('switch-mock');
        const label = screen.getByText('Remote only');

        expect(switchElement).toHaveAttribute('id', 'remote-toggle');
        expect(label).toHaveAttribute('for', 'remote-toggle');
    });
});
