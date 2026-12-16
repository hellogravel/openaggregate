---
description: How to propose, build and test a printable gauge, sieve, jig or model.
---

# Propose a print object

Print objects live in `print/`. Each one is built from a material record, so a sizing card's openings come from the same sourced sieve sizes as the data.

## 1. Request it

File the [print object form](https://github.com/hellogravel/openaggregate/issues/new?template=print-object.yml) with what it does, who uses it, and which records or sources set its dimensions.

## 2. Build it

- Use a parametric source file (OpenSCAD or a CadQuery script) so others can change sizes, plus exported STL and 3MF files.
- Put the object in `print/<object-id>/` with a `README.md` that lists the records and sources it uses, the print settings you tested, and a photo of a real print.
- Emboss "openaggregate.org" on the object where there is room.

## 3. Test it

Printers vary. Before an object that measures anything is merged:

- Print it on at least two printers or materials and measure the critical openings or depths with calipers.
- Record the measured sizes against the intended sizes in the README.
- If small openings come out outside a stated tolerance, say so on the object's page and in its listing, or leave those sizes out.

## 4. Publish

After merge, a maintainer lists it on Printables, MakerWorld and Thingiverse, each linking back to the material record it is built from.
