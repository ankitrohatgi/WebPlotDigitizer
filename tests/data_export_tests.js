/*
    WebPlotDigitizer - web based chart data extraction software (and more)

    Copyright (C) 2026 Ankit Rohatgi

    This program is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.

    This program is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.

    You should have received a copy of the GNU Affero General Public License
    along with this program.  If not, see <https://www.gnu.org/licenses/>
*/


QUnit.module("Data export tests", {
    beforeEach: () => {
        wpd.appData.reset();
    },
    afterEach: () => {
        wpd.appData.reset();
    }
});

function makeBarDataset() {
    const barAxes = new wpd.BarAxes();
    barAxes.calibrate({
        getPoint: (index) => [{
            px: 0,
            py: 0,
            dy: 0
        }, {
            px: 10,
            py: 10,
            dy: 10
        }][index]
    }, false, false);
    const plotData = wpd.appData.getPlotData();
    plotData.addAxes(barAxes, false);
    const dataset = new wpd.Dataset();
    dataset.name = "bars";
    plotData.addDataset(dataset);
    plotData.setAxesForDataset(dataset, barAxes);
    return dataset;
}

QUnit.test("bar labels from point metadata are exported", (assert) => {
    const dataset = makeBarDataset();
    dataset.setMetadataKeys(["label"]);
    dataset.addPixel(0, 0, {
        label: "Apples"
    });
    dataset.addPixel(5, 5, {
        label: "Oranges"
    });

    const tables = wpd.dataExport.getDatasetTables();
    assert.equal(tables.length, 1);
    assert.deepEqual(tables[0].rows.map(r => r[0]), ["Apples", "Oranges"],
        "labels come from metadata.label, not metadata[0]");
});

QUnit.test("bar labels fall back to BarN when no label is stored", (assert) => {
    const dataset = makeBarDataset();
    dataset.addPixel(0, 0);
    dataset.addPixel(5, 5, {});

    const tables = wpd.dataExport.getDatasetTables();
    assert.deepEqual(tables[0].rows.map(r => r[0]), ["Bar0", "Bar1"]);
});

QUnit.test("bar labels survive loading a project file", async (assert) => {
    const loaded = await wpdtest.loadPlotData("files/wpd4.json");
    wpd.appData.getPlotData().deserialize(loaded.plotData.serialize());

    const bars = wpd.dataExport.getDatasetTables().find(t => t.name === "bar data");
    assert.deepEqual(bars.rows.map(r => r[0]), ["Bar0", "Bar1", "Bar2"],
        "labels stored in the project file are exported");
});
