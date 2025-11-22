import Draggable from 'react-draggable';
import { NodeData } from '../types/workflow';

interface Props {
  node: NodeData;
  selected: boolean;
  onSelect: (id: string) => void;
  onDrag: (id: string, x: number, y: number) => void;
}

export default function NodeCard({ node, selected, onSelect, onDrag }: Props) {
  return (
    <Draggable
      position={{ x: node.positionX, y: node.positionY }}
      onStop={(_, data) => onDrag(node.id, data.x, data.y)}
    >
      <div
        className={`absolute w-48 border rounded-lg shadow-sm p-3 bg-white cursor-move ${
          selected ? 'border-slate-800' : 'border-slate-200'
        }`}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node.id);
        }}
      >
        <p className="text-xs uppercase text-slate-500">{node.type}</p>
        <h3 className="font-semibold">{node.config?.name || 'Node'}</h3>
      </div>
    </Draggable>
  );
}
