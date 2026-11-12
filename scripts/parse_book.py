#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Шаг 1: Парсинг учебника «Ұлболсын апай оқулық.docx»
Извлекает структуру (3 модуля, параграфы, контрольные вопросы),
весь текст, математические формулы (OMML -> LaTeX), таблицы и изображения
в src/data/bookContent.json и public/images/book/.
"""

import glob
import json
import os
import re
import shutil
import zipfile
import xml.etree.ElementTree as ET

NS = {
    "w": "http://schemas.openxmlformats.org/wordprocessingml/word/2006/main",
    "w06": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
    "m": "http://schemas.openxmlformats.org/officeDocument/2006/math",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "v": "urn:schemas-microsoft-com:vml",
}

W_NS = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
M_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/math}"
R_NS = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}"
A_NS = "{http://schemas.openxmlformats.org/drawingml/2006/main}"
V_NS = "{urn:schemas-microsoft-com:vml}"

UNICODE_MATH_MAP = {
    "α": r"\alpha ",
    "β": r"\beta ",
    "γ": r"\gamma ",
    "Γ": r"\Gamma ",
    "δ": r"\delta ",
    "∆": r"\Delta ",
    "Δ": r"\Delta ",
    "ε": r"\varepsilon ",
    "ϵ": r"\epsilon ",
    "ζ": r"\zeta ",
    "η": r"\eta ",
    "θ": r"\theta ",
    "Θ": r"\Theta ",
    "ϑ": r"\vartheta ",
    "ι": r"\iota ",
    "κ": r"\kappa ",
    "λ": r"\lambda ",
    "Λ": r"\Lambda ",
    "μ": r"\mu ",
    "µ": r"\mu ",
    "ν": r"\nu ",
    "ξ": r"\xi ",
    "π": r"\pi ",
    "Π": r"\Pi ",
    "ρ": r"\rho ",
    "σ": r"\sigma ",
    "Σ": r"\Sigma ",
    "τ": r"\tau ",
    "υ": r"\upsilon ",
    "φ": r"\varphi ",
    "ϕ": r"\phi ",
    "Φ": r"\Phi ",
    "χ": r"\chi ",
    "ψ": r"\psi ",
    "Ψ": r"\Psi ",
    "ω": r"\omega ",
    "Ω": r"\Omega ",
    "Ω": r"\Omega ",
    "∠": r"\angle ",
    "∙": r"\cdot ",
    "·": r"\cdot ",
    "⋅": r"\cdot ",
    "×": r"\times ",
    "±": r"\pm ",
    "∓": r"\mp ",
    "≈": r"\approx ",
    "≠": r"\neq ",
    "≤": r"\le ",
    "≥": r"\ge ",
    "≪": r"\ll ",
    "≫": r"\gg ",
    "∞": r"\infty ",
    "→": r"\to ",
    "←": r"\leftarrow ",
    "↔": r"\leftrightarrow ",
    "⇒": r"\Rightarrow ",
    "∫": r"\int ",
    "∮": r"\oint ",
    "∑": r"\sum ",
    "∏": r"\prod ",
    "∂": r"\partial ",
    "∇": r"\nabla ",
    "√": r"\sqrt{}",
    "∝": r"\propto ",
    "°": r"^{\circ}",
    "−": "-",
    "–": "-",
}

KNOWN_FUNCS = {
    "sin": r"\sin",
    "cos": r"\cos",
    "tan": r"\tan",
    "tg": r"\text{tg}",
    "ctg": r"\text{ctg}",
    "cot": r"\cot",
    "arcsin": r"\arcsin",
    "arccos": r"\arccos",
    "arctan": r"\arctan",
    "arctg": r"\text{arctg}",
    "ln": r"\ln",
    "lg": r"\text{lg}",
    "log": r"\log",
    "exp": r"\exp",
    "lim": r"\lim",
    "max": r"\max",
    "min": r"\min",
    "const": r"\text{const}",
}


def local_tag(el):
    return el.tag.split("}")[-1] if "}" in el.tag else el.tag


def replace_math_unicode(text: str) -> str:
    if not text:
        return ""
    out = []
    for ch in text:
        if ch in UNICODE_MATH_MAP:
            out.append(UNICODE_MATH_MAP[ch])
        elif "\u0400" <= ch <= "\u04ff":
            # Cyrillic character inside math
            out.append(ch)
        else:
            out.append(ch)
    res = "".join(out)
    # Wrap contiguous Cyrillic words in \text{...}
    res = re.sub(r"([А-Яа-яӘәІіҢңҒғҮүҰұҚқӨөҺһЁё]+)", r"\\text{\1}", res)
    for fn, latex_fn in sorted(KNOWN_FUNCS.items(), key=lambda x: -len(x[0])):
        res = re.sub(rf"(?<!\\)\b{fn}\b", lambda _: latex_fn + " ", res, flags=re.IGNORECASE)
        res = re.sub(rf"(?<!\\){fn}(?=\\[a-zA-Z])", lambda _: latex_fn + " ", res, flags=re.IGNORECASE)
    return res


def omml_to_latex(el) -> str:
    tag = local_tag(el)

    if tag in ("oMathPara", "oMath", "e", "num", "den", "sub", "sup", "deg", "fName"):
        parts = []
        for child in el:
            ctag = local_tag(child)
            if ctag.endswith("Pr") or ctag in ("ctrlPr", "rPr"):
                continue
            parts.append(omml_to_latex(child))
        return "".join(parts).strip()

    if tag == "r":
        texts = []
        for t in el:
            if local_tag(t) == "t" and t.text:
                texts.append(replace_math_unicode(t.text))
        return "".join(texts)

    if tag == "f":
        num_el = el.find(f"{M_NS}num")
        den_el = el.find(f"{M_NS}den")
        num_s = omml_to_latex(num_el) if num_el is not None else ""
        den_s = omml_to_latex(den_el) if den_el is not None else ""
        return rf"\frac{{{num_s}}}{{{den_s}}}"

    if tag == "rad":
        rad_pr = el.find(f"{M_NS}radPr")
        deg_hide = False
        if rad_pr is not None:
            dh = rad_pr.find(f"{M_NS}degHide")
            if dh is not None and dh.attrib.get(f"{M_NS}val", "1") in ("1", "true", "on"):
                deg_hide = True
        deg_el = el.find(f"{M_NS}deg")
        e_el = el.find(f"{M_NS}e")
        deg_s = omml_to_latex(deg_el) if (deg_el is not None and not deg_hide) else ""
        e_s = omml_to_latex(e_el) if e_el is not None else ""
        if deg_s:
            return rf"\sqrt[{deg_s}]{{{e_s}}}"
        return rf"\sqrt{{{e_s}}}"

    if tag == "sSup":
        e_el = el.find(f"{M_NS}e")
        sup_el = el.find(f"{M_NS}sup")
        e_s = omml_to_latex(e_el) if e_el is not None else ""
        sup_s = omml_to_latex(sup_el) if sup_el is not None else ""
        base = f"{{{e_s}}}" if len(e_s) > 1 else e_s
        return f"{base}^{{{sup_s}}}"

    if tag == "sSub":
        e_el = el.find(f"{M_NS}e")
        sub_el = el.find(f"{M_NS}sub")
        e_s = omml_to_latex(e_el) if e_el is not None else ""
        sub_s = omml_to_latex(sub_el) if sub_el is not None else ""
        base = f"{{{e_s}}}" if len(e_s) > 1 else e_s
        return f"{base}_{{{sub_s}}}"

    if tag == "sSubSup":
        e_el = el.find(f"{M_NS}e")
        sub_el = el.find(f"{M_NS}sub")
        sup_el = el.find(f"{M_NS}sup")
        e_s = omml_to_latex(e_el) if e_el is not None else ""
        sub_s = omml_to_latex(sub_el) if sub_el is not None else ""
        sup_s = omml_to_latex(sup_el) if sup_el is not None else ""
        base = f"{{{e_s}}}" if len(e_s) > 1 else e_s
        return f"{base}_{{{sub_s}}}^{{{sup_s}}}"

    if tag == "d":
        dpr = el.find(f"{M_NS}dPr")
        beg = "("
        end = ")"
        if dpr is not None:
            b_el = dpr.find(f"{M_NS}begChr")
            e_el_chr = dpr.find(f"{M_NS}endChr")
            if b_el is not None and f"{M_NS}val" in b_el.attrib:
                beg = b_el.attrib[f"{M_NS}val"]
            if e_el_chr is not None and f"{M_NS}val" in e_el_chr.attrib:
                end = e_el_chr.attrib[f"{M_NS}val"]
        inner = ", ".join(
            omml_to_latex(c) for c in el.findall(f"{M_NS}e")
        )
        l_beg = r"\{" if beg == "{" else (r"\left" + beg if beg in "()[]|" else beg)
        l_end = r"\}" if end == "}" else (r"\right" + end if end in "()[]|" else end)
        if l_beg.startswith(r"\left") and not l_end.startswith(r"\right"):
            l_end = r"\right."
        if l_end.startswith(r"\right") and not l_beg.startswith(r"\left"):
            l_beg = r"\left."
        return f"{l_beg}{inner}{l_end}"

    if tag == "func":
        fn_el = el.find(f"{M_NS}fName")
        e_el = el.find(f"{M_NS}e")
        fn_s = omml_to_latex(fn_el) if fn_el is not None else ""
        e_s = omml_to_latex(e_el) if e_el is not None else ""
        return f"{fn_s} {e_s}".strip()

    if tag == "acc":
        acc_pr = el.find(f"{M_NS}accPr")
        chr_val = "⃗"
        if acc_pr is not None:
            c_el = acc_pr.find(f"{M_NS}chr")
            if c_el is not None and f"{M_NS}val" in c_el.attrib:
                chr_val = c_el.attrib[f"{M_NS}val"]
        e_el = el.find(f"{M_NS}e")
        e_s = omml_to_latex(e_el) if e_el is not None else ""
        if chr_val in ("¯", "̅", "-"):
            return rf"\overline{{{e_s}}}"
        if chr_val in ("^", "ˆ", "̂"):
            return rf"\hat{{{e_s}}}"
        return rf"\vec{{{e_s}}}"

    parts = []
    for child in el:
        ctag = local_tag(child)
        if ctag.endswith("Pr"):
            continue
        parts.append(omml_to_latex(child))
    return "".join(parts)


def extract_images_from_element(el, rels_map):
    imgs = []
    for blip in el.findall(f".//{A_NS}blip"):
        rid = blip.attrib.get(f"{R_NS}embed") or blip.attrib.get(f"{R_NS}link")
        if rid and rid in rels_map:
            imgs.append(rels_map[rid])
    for imdata in el.findall(f".//{V_NS}imagedata"):
        rid = imdata.attrib.get(f"{R_NS}id")
        if rid and rid in rels_map:
            imgs.append(rels_map[rid])
    # Deduplicate preserving order
    seen = set()
    uniq = []
    for img in imgs:
        if img not in seen:
            seen.add(img)
            uniq.append(img)
    return uniq


def parse_paragraph(p_el, rels_map):
    """
    Returns dict with:
      text: markdown/KaTeX string (inline math wrapped in $...$)
      raw_text: plain text
      math_list: list of extracted LaTeX strings
      images: list of image paths (/images/book/...)
      formula_num: e.g. "(1.2)" if paragraph is a numbered formula line
    """
    segments = []
    raw_segments = []
    math_list = []
    combined_latex_parts = []

    for child in p_el:
        ctag = local_tag(child)
        if ctag == "r":
            rpr = child.find(f"{W_NS}rPr")
            vert = None
            if rpr is not None:
                va = rpr.find(f"{W_NS}vertAlign")
                if va is not None:
                    vert = va.attrib.get(f"{W_NS}val")
            t_str = "".join(t.text or "" for t in child.findall(f"{W_NS}t"))
            if t_str:
                raw_segments.append(t_str)
                if vert == "superscript" and t_str.strip():
                    segments.append(f"$^{{{t_str.strip()}}}$")
                    combined_latex_parts.append(f"^{{{replace_math_unicode(t_str.strip())}}}")
                elif vert == "subscript" and t_str.strip():
                    segments.append(f"$_{{{t_str.strip()}}}$")
                    combined_latex_parts.append(f"_{{{replace_math_unicode(t_str.strip())}}}")
                else:
                    segments.append(t_str)
                    combined_latex_parts.append(replace_math_unicode(t_str))
        elif ctag in ("oMath", "oMathPara"):
            latex = omml_to_latex(child).strip()
            if latex:
                math_list.append(latex)
                segments.append(f"${latex}$")
                raw_segments.append(latex)
                combined_latex_parts.append(latex)
        elif ctag == "hyperlink":
            t_str = "".join(t.text or "" for t in child.findall(f".//{W_NS}t"))
            if t_str:
                segments.append(t_str)
                raw_segments.append(t_str)

    text = "".join(segments).strip()
    # Normalize multiple spaces
    text = re.sub(r"[ \t]{2,}", " ", text)
    raw_text = re.sub(r"[ \t]{2,}", " ", "".join(raw_segments).strip())
    images = extract_images_from_element(p_el, rels_map)

    formula_num = None
    m_num = re.search(r"\((\d+\.\d+)\)\s*$", raw_text)
    if m_num:
        formula_num = m_num.group(1)

    combined_latex = "".join(combined_latex_parts)
    combined_latex = re.sub(r"\(\d+\.\d+\)\s*$", "", combined_latex).strip(" .,:;\t")
    combined_latex = re.sub(r"[ \t]{2,}", " \\; ", combined_latex)

    return {
        "text": text,
        "raw_text": raw_text,
        "math_list": math_list,
        "combined_latex": combined_latex,
        "images": images,
        "formula_num": formula_num,
    }


def parse_table(tbl_el, rels_map):
    rows_data = []
    table_images = []
    table_math = []
    for tr in tbl_el.findall(f"{W_NS}tr"):
        row_cells = []
        for tc in tr.findall(f"{W_NS}tc"):
            cell_texts = []
            for p in tc.findall(f"{W_NS}p"):
                p_info = parse_paragraph(p, rels_map)
                if p_info["text"]:
                    cell_texts.append(p_info["text"])
                for img in p_info["images"]:
                    if img not in table_images:
                        table_images.append(img)
                table_math.extend(p_info["math_list"])
            row_cells.append("\n".join(cell_texts).strip())
        if any(c for c in row_cells):
            rows_data.append(row_cells)
    return {
        "rows": rows_data,
        "images": table_images,
        "math_list": table_math,
    }


SECTION_DEFINITIONS = [
    # Module 1
    {"id": "1.1", "moduleId": "mod-1", "title": "§ 1.1. Жарықтың электромагниттік теориясы туралы түсінік", "page": 6, "labIds": []},
    {"id": "1.2", "moduleId": "mod-1", "title": "§ 1.2. Жарық көздері. Гюйгенс принципі", "page": 7, "labIds": []},
    {"id": "1.3", "moduleId": "mod-1", "title": "§ 1.3. Жарықтың шағылуы мен сынуы", "page": 9, "labIds": [1]},
    {"id": "1.4", "moduleId": "mod-1", "title": "§ 1.4. Сфералық айналар", "page": 19, "labIds": [2]},
    {"id": "1.5", "moduleId": "mod-1", "title": "§ 1.5. Линзалар және оның түрлері", "page": 22, "labIds": [2]},
    {"id": "1.6", "moduleId": "mod-1", "title": "§ 1.6. Линзалар аберрациясы. Көз — оптикалық жүйе", "page": 26, "labIds": [3]},
    {"id": "1.7", "moduleId": "mod-1", "title": "§ 1.7. Фотометрия негіздері", "page": 32, "labIds": []},
    # Module 2
    {"id": "2.1", "moduleId": "mod-2", "title": "§ 2.1. Жарық интерференциясы", "page": 40, "labIds": [4]},
    {"id": "2.2", "moduleId": "mod-2", "title": "§ 2.2. Жазық параллель пластинкадағы жарықтың интерференциялауы", "page": 45, "labIds": [4]},
    {"id": "2.3", "moduleId": "mod-2", "title": "§ 2.3. Ньютон сақиналары", "page": 48, "labIds": [4]},
    {"id": "2.4", "moduleId": "mod-2", "title": "§ 2.4. Жарық дифракциясы", "page": 50, "labIds": [5]},
    {"id": "2.5", "moduleId": "mod-2", "title": "§ 2.5. Параллель сәулелер дифракциясы", "page": 59, "labIds": [5]},
    {"id": "2.6", "moduleId": "mod-2", "title": "§ 2.6. Дифракциялық тордағы дифракция", "page": 60, "labIds": [5]},
    {"id": "2.7", "moduleId": "mod-2", "title": "§ 2.7. Жарық дисперсиясы. Нормальды және аномальды дисперсия", "page": 62, "labIds": [6]},
    {"id": "2.8", "moduleId": "mod-2", "title": "§ 2.8. Жарық поляризациясы", "page": 68, "labIds": [7]},
    # Module 3
    {"id": "3.1", "moduleId": "mod-3", "title": "§ 3.1. Жылулық сәулелену. Кирхгофф заңы. Абсолют қара дене және Планк өрнегі", "page": 72, "labIds": [8]},
    {"id": "3.2", "moduleId": "mod-3", "title": "§ 3.2. Фотоэлектрлік эффект", "page": 81, "labIds": [9]},
    {"id": "3.3", "moduleId": "mod-3", "title": "§ 3.3. Жарықтың кванттық табиғаты", "page": 86, "labIds": [9]},
    {"id": "3.4", "moduleId": "mod-3", "title": "§ 3.4. Фотонның массасы мен импульсы", "page": 89, "labIds": []},
    {"id": "3.5", "moduleId": "mod-3", "title": "§ 3.5. Жарықтың корпускулалық-толқындық табиғаты", "page": 91, "labIds": []},
]


def match_section_start(raw_text: str):
    t = raw_text.strip()
    if len(t) > 120:
        return None
    patterns = [
        (r"^§?\s*1\.1\s+Жарықтың", "1.1"),
        (r"^§?\s*1\.2\s+Жарық", "1.2"),
        (r"^§?\s*1\.3\s+Жарықтың", "1.3"),
        (r"^§?\s*1\.4\s+Сфералық", "1.4"),
        (r"^§?\s*1\.5\s+Линзалар", "1.5"),
        (r"^§?\s*1\.6\s+Линзалар", "1.6"),
        (r"^Фотометрия негіздері$", "1.7"),
        (r"^§?\s*2\.1\.?\s+Жарық", "2.1"),
        (r"^§?\s*2\.2\.?\s+Жазық", "2.2"),
        (r"^§?\s*2\.3\.?\s+Ньютон", "2.3"),
        (r"^§?\s*2\.4\.?\s+Жарық", "2.4"),
        (r"^§?\s*2\.5\.?\s+Параллель", "2.5"),
        (r"^§?\s*2\.6\.?\s+Дифракциялық", "2.6"),
        (r"^§?\s*2\.7\.?\s+Жарық", "2.7"),
        (r"^§?\s*2\.8\.?\s+Жарық", "2.8"),
        (r"^§?\s*3\.1\.?\s+Жылулық", "3.1"),
        (r"^§?\s*3\.2\.?\s+Фотоэлектрлік", "3.2"),
        (r"^§?\s*3\.3\.?\s*Жарықтың", "3.3"),
        (r"^§?\s*3\.4\.?\s*Фотонның", "3.4"),
        (r"^§?\s*3\.5\.?\s*Жарықтың", "3.5"),
    ]
    for pat, sec_id in patterns:
        if re.search(pat, t):
            return sec_id
    return None


def main():
    root_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    docx_files = glob.glob(os.path.join(root_dir, "*.docx"))
    if not docx_files:
        raise FileNotFoundError("Не найден .docx файл учебника в корневой папке")
    docx_path = docx_files[0]

    img_out_dir = os.path.join(root_dir, "public", "images", "book")
    os.makedirs(img_out_dir, exist_ok=True)

    json_out_dir = os.path.join(root_dir, "src", "data")
    os.makedirs(json_out_dir, exist_ok=True)
    json_out_path = os.path.join(json_out_dir, "bookContent.json")

    rels_map = {}
    extracted_images_count = 0

    with zipfile.ZipFile(docx_path, "r") as z:
        # 1. Extract all word/media/* images to public/images/book/
        for name in z.namelist():
            if name.startswith("word/media/") and not name.endswith("/"):
                fname = os.path.basename(name)
                target_path = os.path.join(img_out_dir, fname)
                with z.open(name) as src, open(target_path, "wb") as dst:
                    shutil.copyfileobj(src, dst)
                extracted_images_count += 1

        # 2. Parse word/_rels/document.xml.rels
        rels_xml = ET.fromstring(z.read("word/_rels/document.xml.rels"))
        for rel in rels_xml:
            rid = rel.attrib.get("Id")
            target = rel.attrib.get("Target", "")
            if rid and "media/" in target:
                fname = os.path.basename(target)
                rels_map[rid] = f"/images/book/{fname}"

        # 3. Parse word/document.xml
        doc_root = ET.fromstring(z.read("word/document.xml"))

    body = doc_root.find(f"{W_NS}body")

    sections_map = {
        s["id"]: {
            **s,
            "blocks": [],
            "formulas": [],
            "images": [],
        }
        for s in SECTION_DEFINITIONS
    }

    review_questions = {
        "mod-1": [],
        "mod-2": [],
        "mod-3": [],
    }
    intro_paragraphs = []
    bibliography = []
    all_formulas = []

    current_section_id = None
    in_intro = False
    in_review_for = None
    in_bibliography = False
    pending_images = []
    last_paragraph_text = ""

    for child in body:
        tag = local_tag(child)

        if tag == "p":
            p_info = parse_paragraph(child, rels_map)
            raw = p_info["raw_text"]
            text = p_info["text"]
            imgs = p_info["images"]

            # Detect major boundaries
            if raw.startswith("КІРІСПЕ"):
                in_intro = True
                current_section_id = None
                in_review_for = None
                continue

            if re.search(r"^(І-ТАРАУ|II ТАРАУ|III ТАРАУ)", raw):
                in_intro = False
                in_review_for = None
                continue

            if "Геометриялық оптика" in raw and "қорытындылауға арналған сұрақтар" in raw:
                current_section_id = None
                in_review_for = "mod-1"
                continue
            if "Фотометрия бойынша бақылау сұрақтары" in raw:
                current_section_id = None
                in_review_for = "mod-1"
                continue
            if "Толқындық оптика" in raw and "қорытындылауға арналған сұрақтар" in raw:
                current_section_id = None
                in_review_for = "mod-2"
                continue
            if "Кванттық оптика" in raw and "қорытындылауға арналған сұрақтар" in raw:
                current_section_id = None
                in_review_for = "mod-3"
                continue
            if raw.startswith("Пайдаланылған әдебиеттер"):
                current_section_id = None
                in_review_for = None
                in_bibliography = True
                continue
            if raw.startswith("МАЗМҰНЫ") or raw.startswith("Авторлар туралы"):
                current_section_id = None
                in_review_for = None
                in_bibliography = False
                continue

            sec_match = match_section_start(raw)
            if sec_match:
                in_intro = False
                in_review_for = None
                current_section_id = sec_match
                continue

            if in_intro and text:
                intro_paragraphs.append(text)
                continue

            if in_review_for and raw:
                q_clean = re.sub(r"^\d+[\)\.]\s*", "", raw).strip()
                if len(q_clean) > 8:
                    review_questions[in_review_for].append(q_clean)
                continue

            if in_bibliography and raw:
                if len(raw) > 10:
                    bibliography.append(raw)
                continue

            if not current_section_id:
                continue

            sec = sections_map[current_section_id]

            # Handle subheadings §3.1.2 and §3.1.3 inside 3.1
            if re.match(r"^§?\s*3\.1\.[23]\b", raw):
                sec["blocks"].append({
                    "type": "subheading",
                    "text": raw,
                })
                continue

            # Collect images on this paragraph
            for im in imgs:
                pending_images.append(im)

            # Check if this paragraph is a figure caption ("12-сурет..." or "Сурет...")
            is_caption = bool(re.match(r"^(\d+\s*-\s*сурет|Сурет)", raw, re.IGNORECASE))
            if is_caption and pending_images:
                for im in pending_images:
                    img_entry = {"src": im, "caption": raw}
                    sec["blocks"].append({"type": "image", **img_entry})
                    sec["images"].append(img_entry)
                pending_images = []
                continue
            elif pending_images and text and not is_caption:
                # Flush pending images before regular text if they didn't have a dedicated caption line
                for im in pending_images:
                    img_entry = {"src": im, "caption": ""}
                    sec["blocks"].append({"type": "image", **img_entry})
                    sec["images"].append(img_entry)
                pending_images = []

            # Check if this paragraph is a standalone or numbered formula
            if p_info["formula_num"] or (
                p_info["math_list"]
                and len(raw) < 90
                and not raw.endswith(".")
            ):
                latex_str = p_info["combined_latex"] or (" \\; ".join(p_info["math_list"]) if p_info["math_list"] else "")
                if not latex_str:
                    # Plain-text equation like "α=β (1.1)"
                    cleaned_eq = re.sub(r"\(\d+\.\d+\)\s*$", "", raw).strip(" .,:;")
                    latex_str = replace_math_unicode(cleaned_eq)
                f_obj = {
                    "number": p_info["formula_num"] or "",
                    "latex": latex_str,
                    "context": last_paragraph_text[:180] if last_paragraph_text else sec["title"],
                    "sectionId": current_section_id,
                    "moduleId": sec["moduleId"],
                }
                sec["blocks"].append({
                    "type": "formula",
                    "number": f_obj["number"],
                    "latex": f_obj["latex"],
                    "text": text,
                })
                if p_info["formula_num"] or len(latex_str) > 3:
                    sec["formulas"].append(f_obj)
                    if p_info["formula_num"]:
                        all_formulas.append(f_obj)
                continue

            if text:
                sec["blocks"].append({
                    "type": "paragraph",
                    "text": text,
                })
                last_paragraph_text = raw

        elif tag == "tbl" and current_section_id:
            sec = sections_map[current_section_id]
            t_info = parse_table(child, rels_map)
            for im in t_info["images"]:
                img_entry = {"src": im, "caption": ""}
                sec["blocks"].append({"type": "image", **img_entry})
                sec["images"].append(img_entry)
            if t_info["rows"]:
                sec["blocks"].append({
                    "type": "table",
                    "rows": t_info["rows"],
                })

    # Flush any remaining pending images
    if current_section_id and pending_images:
        sec = sections_map[current_section_id]
        for im in pending_images:
            img_entry = {"src": im, "caption": ""}
            sec["blocks"].append({"type": "image", **img_entry})
            sec["images"].append(img_entry)

    modules = [
        {
            "id": "mod-1",
            "number": 1,
            "title": "І-ТАРАУ. ГЕОМЕТРИЯЛЫҚ ОПТИКА НЕГІЗДЕРІ ЖӘНЕ ФОТОМЕТРИЯ",
            "titleRu": "Модуль 1. Основы геометрической оптики и фотометрия",
            "shortTitle": "Геометриялық оптика және фотометрия",
            "shortTitleRu": "Геометрическая оптика и фотометрия",
            "description": "Жарықтың электромагниттік табиғаты, Гюйгенс принципі, шағылу және сыну заңдары, сфералық айналар, линзалар, көздің оптикалық жүйесі және фотометрия заңдары.",
            "sections": [sections_map[s["id"]] for s in SECTION_DEFINITIONS if s["moduleId"] == "mod-1"],
            "reviewQuestions": review_questions["mod-1"],
        },
        {
            "id": "mod-2",
            "number": 2,
            "title": "ІІ-ТАРАУ. ТОЛҚЫНДЫҚ ОПТИКА",
            "titleRu": "Модуль 2. Волновая оптика",
            "shortTitle": "Толқындық оптика",
            "shortTitleRu": "Волновая оптика",
            "description": "Жарық интерференциясы, жұқа пластинкалар мен Ньютон сақиналары, Гюйгенс-Френель принципі, дифракциялық тор, дисперсия және жарық поляризациясы.",
            "sections": [sections_map[s["id"]] for s in SECTION_DEFINITIONS if s["moduleId"] == "mod-2"],
            "reviewQuestions": review_questions["mod-2"],
        },
        {
            "id": "mod-3",
            "number": 3,
            "title": "ІІІ-ТАРАУ. КВАНТТЫҚ ОПТИКА",
            "titleRu": "Модуль 3. Квантовая оптика",
            "shortTitle": "Кванттық оптика",
            "shortTitleRu": "Квантовая оптика",
            "description": "Жылулық сәулелену, Кирхгофф, Стефан-Больцман, Вин заңдары, Планк гипотезасы, сыртқы фотоэффект, Эйнштейн теңдеуі, фотон импульсі және корпускулалық-толқындық дуализм.",
            "sections": [sections_map[s["id"]] for s in SECTION_DEFINITIONS if s["moduleId"] == "mod-3"],
            "reviewQuestions": review_questions["mod-3"],
        },
    ]

    output_data = {
        "metadata": {
            "title": "ОПТИКА",
            "subtitle": "Оқу құралы",
            "authors": [
                "Б.К. Калиев",
                "М.К. Аманбаева",
                "Ә.Х. Сарыбаева",
                "Ұ.Ә. Әбітаева",
            ],
            "university": "Қорқыт Ата атындағы Қызылорда университеті",
            "city": "Қызылорда",
            "year": 2025,
            "isbn": "978-601-280-762-2",
            "intro": intro_paragraphs,
            "bibliography": bibliography,
        },
        "modules": modules,
        "formulas": all_formulas,
    }

    with open(json_out_path, "w", encoding="utf-8") as f:
        json.dump(output_data, f, ensure_ascii=False, indent=2)

    total_blocks = sum(len(s["blocks"]) for m in modules for s in m["sections"])
    total_sec_formulas = sum(len(s["formulas"]) for m in modules for s in m["sections"])
    total_questions = sum(len(m["reviewQuestions"]) for m in modules)

    print(f"Done! Extracted {extracted_images_count} images to {img_out_dir}")
    print(f"Saved JSON to {json_out_path}")
    print(f"Modules: {len(modules)}, Sections: {len(SECTION_DEFINITIONS)}, Blocks: {total_blocks}")
    print(f"Section formulas: {total_sec_formulas}, Numbered formulas: {len(all_formulas)}, Review questions: {total_questions}")


if __name__ == "__main__":
    main()
