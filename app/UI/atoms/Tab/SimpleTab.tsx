import {
  IconChevronCompactUp,
  IconChevronCompactDown,
  IconDownload,
} from "@tabler/icons-react";
import { useCollapse } from "~/hooks";
import Button from "../Button/Button";
import "./SimpleTab.css";
interface Props {
  item: {
    icon: string | JSX.Element;
    title: string;
    content: string;
    fill: string;
    document?: string;
  };
  index: number;
}

/* <div class="OutlineElement Ltr SCXW103277421 BCX0">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">A fin de actualizar los antecedentes legales de las sociedades, se deber&aacute;n presentar los siguientes antecedentes:</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</div>
<div class="SCXW103277421 BCX0">
<div class="ListContainerWrapper SCXW103277421 BCX0">
<ul class="BulletListStyle1 SCXW103277421 BCX0" role="list">
<li class="OutlineElement Ltr SCXW103277421 BCX0" role="listitem" data-leveltext="" data-font="Symbol" data-listid="10" data-list-defn-props="{&quot;335552541&quot;:1,&quot;335559685&quot;:720,&quot;335559991&quot;:360,&quot;469769226&quot;:&quot;Symbol&quot;,&quot;469769242&quot;:[8226],&quot;469777803&quot;:&quot;left&quot;,&quot;469777804&quot;:&quot;&quot;,&quot;469777815&quot;:&quot;multilevel&quot;}" aria-setsize="-1" data-aria-posinset="1" data-aria-level="1">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Escritura p&uacute;blica de constituci&oacute;n de la sociedad.</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</li>
</ul>
</div>
<div class="ListContainerWrapper SCXW103277421 BCX0">
<ul class="BulletListStyle1 SCXW103277421 BCX0" role="list">
<li class="OutlineElement Ltr SCXW103277421 BCX0" role="listitem" data-leveltext="" data-font="Symbol" data-listid="10" data-list-defn-props="{&quot;335552541&quot;:1,&quot;335559685&quot;:720,&quot;335559991&quot;:360,&quot;469769226&quot;:&quot;Symbol&quot;,&quot;469769242&quot;:[8226],&quot;469777803&quot;:&quot;left&quot;,&quot;469777804&quot;:&quot;&quot;,&quot;469777815&quot;:&quot;multilevel&quot;}" aria-setsize="-1" data-aria-posinset="2" data-aria-level="1">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Inscripci&oacute;n del extracto en el Registro de Comercio correspondiente.</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</li>
</ul>
</div>
<div class="ListContainerWrapper SCXW103277421 BCX0">
<ul class="BulletListStyle1 SCXW103277421 BCX0" role="list">
<li class="OutlineElement Ltr SCXW103277421 BCX0" role="listitem" data-leveltext="" data-font="Symbol" data-listid="10" data-list-defn-props="{&quot;335552541&quot;:1,&quot;335559685&quot;:720,&quot;335559991&quot;:360,&quot;469769226&quot;:&quot;Symbol&quot;,&quot;469769242&quot;:[8226],&quot;469777803&quot;:&quot;left&quot;,&quot;469777804&quot;:&quot;&quot;,&quot;469777815&quot;:&quot;multilevel&quot;}" aria-setsize="-1" data-aria-posinset="3" data-aria-level="1">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Publicaci&oacute;n del extracto en el Diario Oficial.</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</li>
</ul>
</div>
<div class="ListContainerWrapper SCXW103277421 BCX0">
<ul class="BulletListStyle1 SCXW103277421 BCX0" role="list">
<li class="OutlineElement Ltr SCXW103277421 BCX0" role="listitem" data-leveltext="" data-font="Symbol" data-listid="10" data-list-defn-props="{&quot;335552541&quot;:1,&quot;335559685&quot;:720,&quot;335559991&quot;:360,&quot;469769226&quot;:&quot;Symbol&quot;,&quot;469769242&quot;:[8226],&quot;469777803&quot;:&quot;left&quot;,&quot;469777804&quot;:&quot;&quot;,&quot;469777815&quot;:&quot;multilevel&quot;}" aria-setsize="-1" data-aria-posinset="4" data-aria-level="1">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Copia de toda escritura de modificaci&oacute;n de la sociedad con su respectiva legalizaci&oacute;n (extracto protocolizado, inscrito y publicado).</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</li>
</ul>
</div>
<div class="ListContainerWrapper SCXW103277421 BCX0">
<ul class="BulletListStyle1 SCXW103277421 BCX0" role="list">
<li class="OutlineElement Ltr SCXW103277421 BCX0" role="listitem" data-leveltext="" data-font="Symbol" data-listid="10" data-list-defn-props="{&quot;335552541&quot;:1,&quot;335559685&quot;:720,&quot;335559991&quot;:360,&quot;469769226&quot;:&quot;Symbol&quot;,&quot;469769242&quot;:[8226],&quot;469777803&quot;:&quot;left&quot;,&quot;469777804&quot;:&quot;&quot;,&quot;469777815&quot;:&quot;multilevel&quot;}" aria-setsize="-1" data-aria-posinset="5" data-aria-level="1">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Copia de los poderes vigentes de la sociedad.</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</li>
</ul>
</div>
<div class="OutlineElement Ltr SCXW103277421 BCX0">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Si la sociedad tiene m&aacute;s de dos a&ntilde;os de su constituci&oacute;n, es necesario que se acompa&ntilde;e copia de la inscripci&oacute;n del extracto de la escritura de constituci&oacute;n de dicha sociedad, </span><span class="NormalTextRun SCXW103277421 BCX0">de fecha reciente</span><span class="TextRun SCXW103277421 BCX0" lang="ES-CL" xml:lang="ES-CL" data-contrast="auto"><span class="NormalTextRun SCXW103277421 BCX0">, inscrita a fojas </span><span class="NormalTextRun SpellingErrorV2Themed SCXW103277421 BCX0">xx</span> <span class="NormalTextRun SpellingErrorV2Themed SCXW103277421 BCX0">N&deg;</span> <span class="NormalTextRun SpellingErrorV2Themed SCXW103277421 BCX0">xx</span><span class="NormalTextRun SCXW103277421 BCX0">, a&ntilde;o </span><span class="NormalTextRun SpellingErrorV2Themed SCXW103277421 BCX0">xx</span><span class="NormalTextRun SCXW103277421 BCX0">, en el Registro de Comercio que corresponda, con anotaciones marginales, si las hubiere, sus apoderados y facultades.</span></span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</div>
<div class="OutlineElement Ltr SCXW103277421 BCX0">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Dichos documentos deben venir legalizados ante Notario con c&oacute;digo de verificaci&oacute;n para su validaci&oacute;n.</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</div>
<div class="OutlineElement Ltr SCXW103277421 BCX0">
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Nota:</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</div>
<div class="OutlineElement Ltr SCXW103277421 BCX0">
<blockquote>
<p class="Paragraph SCXW103277421 BCX0"><span class="NormalTextRun SCXW103277421 BCX0">Los poderes que consten por escritura p&uacute;blica, se les reconocer&aacute; una vigencia de 2 a&ntilde;os contados desde su otorgamiento, al cabo de los cuales deber&aacute; acreditarse su vigencia por medio de timbre del Archivero Judicial o por medio de certificado de vigencia del Conservador de Bienes Ra&iacute;ces y de Comercio correspondiente.</span><span class="EOP SCXW103277421 BCX0" data-ccp-props="{}">&nbsp;</span></p>
</blockquote>
</div>
</div> */

const Tabs = ({ item, index }: Props) => {
  const { collapsed, toggle, containerRef } = useCollapse(false);

  return (
    <>
      <div
        onClickCapture={toggle}
        className={`py-[21px] px-[27px] items-center cursor-pointer ${
          !collapsed ? "hover:bg-gray-dark" : ""
        } transition-all duration-200 flex justify-between  w-full min-h-[60px]`}
        style={{
          backgroundColor: index % 2 === 0 ? item.fill : "#E5E7EB",
        }}
      >
        <div className="flex gap-4 items-center">
          {typeof item.icon === "string" ? (
            <span
              className={`font-bold ${
                collapsed ? "text-[#1F2A37]" : "text-white"
              }`}
            >
              <img src={item.icon} alt="icon" />
            </span>
          ) : (
            item.icon
          )}
          <p className="text-base font-[400] text-[#1F2A37]">{item.title}</p>
        </div>
        <div className="w-[24px]">
          {collapsed ? (
            <IconChevronCompactUp className={"text-[#1F2A37]"} size={24} />
          ) : (
            <IconChevronCompactDown className={"text-[#1F2A37]"} size={24} />
          )}
        </div>
      </div>
      <div
        ref={containerRef}
        className="overflow-hidden transition-all duration-200 w-full"
        style={{
          height: collapsed ? containerRef.current?.scrollHeight : 0,
          backgroundColor: index % 2 === 0 ? item.fill : "#E5E7EB",
        }}
      >
        <div className="flex flex-col px-[50px] pb-[26px] text-[#1F2A37]">
          <div
            className="text-base html_content"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
            dangerouslySetInnerHTML={{ __html: item.content }}
          />
          {item.document && (
            <Button
              href={item.document}
              target="_blank"
              classes="mt-[16px] bg-s-primary rounded-lg text-white text-sm max-w-[197px] h-[37px] !px-0"
            >
              <div className="flex items-center justify-center">
                <span className="mr-[8px]">Descargar documento</span>
                <IconDownload size={16} />
              </div>
            </Button>
          )}
        </div>
      </div>
    </>
  );
};

export default Tabs;
