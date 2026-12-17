"""Run with uv run --python 3.11 --with quspect==0.6.4 python bell.py."""

from importlib.metadata import version
from xml.etree import ElementTree

from quspect import QuantumCircuit
from quspect.simulation import Simulator
from quspect.visualization import display_sampling, draw_svg_circuit


def save_counts(result, filename):
    """Leave space for the count and percentage labels in QuSpect 0.6.4."""
    display_sampling(result).to_file(filename)
    # The SDK leaves 32 px after the longest bar. Keep the text inside the SVG.
    ElementTree.register_namespace("", "http://www.w3.org/2000/svg")
    tree = ElementTree.parse(filename)
    svg = tree.getroot()
    width = str(int(svg.attrib["width"]) + 64)
    svg.set("width", width)
    svg.set("viewBox", f"0 0 {width} {svg.attrib['height']}")
    svg[0].set("width", width)  # Background rectangle
    tree.write(filename, encoding="utf-8")


def main():
    circuit = QuantumCircuit(name="bell").h(0).cx(0, 1).measure_all()
    result = Simulator(seed=7).run(circuit, shots=1024)

    print(f"QuSpect {version('quspect')} | shots={result.num_shots} | seed=7")
    print(result.counts)
    draw_svg_circuit(circuit).to_file("bell.svg")
    save_counts(result, "bell-counts.svg")


if __name__ == "__main__":
    main()

